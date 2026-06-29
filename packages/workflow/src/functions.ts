import { db } from "@repo/db";
import { runClarificationAgent, runPlanningAgent, runPrdAgent } from "@repo/ai";
import { clarificationRequested, inngest, prdRequested, tasksRequested } from "./client";
const running = (id: string, progress = 10) =>
  db.workflowRun.update({ where: { id }, data: { status: "RUNNING", progress } });
const completed = (id: string) =>
  db.workflowRun.update({ where: { id }, data: { status: "COMPLETED", progress: 100 } });
const failed = (id: string, error: unknown) =>
  db.workflowRun.update({
    where: { id },
    data: { status: "FAILED", error: error instanceof Error ? error.message : "Workflow failed" },
  });

export const generateClarifications = inngest.createFunction(
  {
    id: "generate-clarification-questions",
    retries: 3,
    triggers: [clarificationRequested],
    onFailure: ({ event }) => failed(event.data.event.data.workflowId, event.data.error),
  },
  async ({ event, step }) => {
    await step.run("mark-running", () => running(event.data.workflowId));
    const feature = await step.run("load-feature", () =>
      db.featureRequest.findUniqueOrThrow({ where: { id: event.data.featureRequestId } }),
    );
    const result = await step.run("generate-questions", () => runClarificationAgent(feature));
    await step.run("save-questions", async () => {
      await db.$transaction([
        db.clarification.deleteMany({ where: { featureRequestId: feature.id, answer: null } }),
        ...result.questions.map((q) =>
          db.clarification.create({ data: { featureRequestId: feature.id, question: q.question } }),
        ),
      ]);
      await db.featureRequest.update({
        where: { id: feature.id },
        data: { status: result.sufficient ? "READY_FOR_PRD" : "NEEDS_CLARIFICATION" },
      });
      return completed(event.data.workflowId);
    });
    return result;
  },
);

export const generatePrd = inngest.createFunction(
  {
    id: "generate-prd",
    retries: 3,
    triggers: [prdRequested],
    onFailure: ({ event }) => failed(event.data.event.data.workflowId, event.data.error),
  },
  async ({ event, step }) => {
    await step.run("mark-running", () => running(event.data.workflowId));
    const feature = await step.run("load-context", () =>
      db.featureRequest.findUniqueOrThrow({
        where: { id: event.data.featureRequestId },
        include: { clarifications: true, prds: { orderBy: { version: "desc" }, take: 1 } },
      }),
    );
    const result = await step.run("generate-prd", () =>
      runPrdAgent({ feature, clarifications: feature.clarifications }),
    );
    const prd = await step.run("save-prd", () =>
      db.pRD.create({
        data: {
          featureRequestId: feature.id,
          markdown: result.markdown,
          version: (feature.prds[0]?.version ?? 0) + 1,
        },
      }),
    );
    await step.run("complete", async () => {
      await db.featureRequest.update({
        where: { id: feature.id },
        data: { status: "PRD_GENERATED" },
      });
      return completed(event.data.workflowId);
    });
    return prd;
  },
);

export const generateTasks = inngest.createFunction(
  {
    id: "generate-engineering-tasks",
    retries: 3,
    triggers: [tasksRequested],
    onFailure: ({ event }) => failed(event.data.event.data.workflowId, event.data.error),
  },
  async ({ event, step }) => {
    await step.run("mark-running", () => running(event.data.workflowId));
    const prd = await step.run("load-prd", () =>
      db.pRD.findUniqueOrThrow({ where: { id: event.data.prdId } }),
    );
    const plan = await step.run("plan-tasks", () => runPlanningAgent(prd.markdown));
    await step.run("save-tasks", async () => {
      const ids = new Map<string, string>();
      for (const [position, item] of plan.tasks.entries()) {
        const task = await db.task.create({
          data: {
            prdId: prd.id,
            parentId: item.parentKey ? ids.get(item.parentKey) : undefined,
            type: item.type,
            title: item.title,
            description: `${item.objective}\n\n${item.technicalDescription}`,
            acceptanceCriteria: item.acceptanceCriteria,
            estimate: item.estimate,
            priority: item.priority,
            dependencies: item.dependencies,
            labels: item.labels,
            position,
          },
        });
        ids.set(item.key, task.id);
      }
      await db.featureRequest.update({
        where: { id: prd.featureRequestId },
        data: { status: "TASKS_GENERATED" },
      });
      return completed(event.data.workflowId);
    });
    return { count: plan.tasks.length };
  },
);
export const functions = [generateClarifications, generatePrd, generateTasks];
