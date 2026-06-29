import { z } from "zod";
import { protectedProcedure, router } from "../trpc";
import { requirePrdAccess } from "../access";
import { inngest } from "@repo/workflow";
const taskId = z.object({ id: z.string().uuid() });
const taskStatus = z.enum(["TODO", "IN_PROGRESS", "REVIEW", "DONE"]);
const taskPriority = z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]);
async function accessTask(
  ctx: { db: typeof import("@repo/db").db; user: { id: string } },
  id: string,
  write = false,
) {
  const task = await ctx.db.task.findUniqueOrThrow({ where: { id } });
  await requirePrdAccess(ctx.db, task.prdId, ctx.user.id, write);
  return task;
}
export const taskRouter = router({
  generate: protectedProcedure
    .input(z.object({ prdId: z.string().uuid() }))
    .mutation(async ({ ctx, input }) => {
      await requirePrdAccess(ctx.db, input.prdId, ctx.user.id, true);
      const run = await ctx.db.workflowRun.create({ data: { type: "TASKS", prdId: input.prdId } });
      await inngest.send({
        name: "shipflow/tasks.requested",
        data: { ...input, workflowId: run.id },
      });
      return run;
    }),
  list: protectedProcedure
    .input(
      z.object({
        prdId: z.string().uuid(),
        search: z.string().default(""),
        priority: taskPriority.optional(),
        assignee: z.string().optional(),
      }),
    )
    .query(async ({ ctx, input }) => {
      await requirePrdAccess(ctx.db, input.prdId, ctx.user.id);
      return ctx.db.task.findMany({
        where: {
          prdId: input.prdId,
          priority: input.priority,
          assignee: input.assignee,
          OR: input.search
            ? [
                { title: { contains: input.search, mode: "insensitive" } },
                { description: { contains: input.search, mode: "insensitive" } },
              ]
            : undefined,
        },
        orderBy: [{ status: "asc" }, { position: "asc" }],
      });
    }),
  move: protectedProcedure
    .input(taskId.extend({ status: taskStatus, position: z.number() }))
    .mutation(async ({ ctx, input }) => {
      await accessTask(ctx, input.id, true);
      return ctx.db.task.update({
        where: { id: input.id },
        data: { status: input.status, position: input.position },
      });
    }),
  update: protectedProcedure
    .input(
      taskId.extend({
        title: z.string().min(2).optional(),
        description: z.string().min(2).optional(),
        estimate: z.number().int().positive().nullable().optional(),
        priority: taskPriority.optional(),
        labels: z.array(z.string()).optional(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      await accessTask(ctx, input.id, true);
      const { id, ...data } = input;
      return ctx.db.task.update({ where: { id }, data });
    }),
  reorder: protectedProcedure
    .input(
      z.object({
        updates: z
          .array(z.object({ id: z.string().uuid(), status: taskStatus, position: z.number() }))
          .min(1),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      for (const update of input.updates) await accessTask(ctx, update.id, true);
      return ctx.db.$transaction(
        input.updates.map((u) =>
          ctx.db.task.update({
            where: { id: u.id },
            data: { status: u.status, position: u.position },
          }),
        ),
      );
    }),
  assign: protectedProcedure
    .input(taskId.extend({ assignee: z.string().max(160).nullable() }))
    .mutation(async ({ ctx, input }) => {
      await accessTask(ctx, input.id, true);
      return ctx.db.task.update({ where: { id: input.id }, data: { assignee: input.assignee } });
    }),
});
