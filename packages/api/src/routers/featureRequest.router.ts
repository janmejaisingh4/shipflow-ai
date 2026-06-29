import { z } from "zod";
import { protectedProcedure, router } from "../trpc";
import { requireFeatureAccess, requireProjectAccess } from "../access";
import { inngest } from "@repo/workflow";
const priority = z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]);
const status = z.enum([
  "DRAFT",
  "NEEDS_CLARIFICATION",
  "READY_FOR_PRD",
  "PRD_GENERATED",
  "TASKS_GENERATED",
]);
const fields = z.object({
  title: z.string().min(3).max(160),
  description: z.string().min(20).max(10000),
  priority,
  businessValue: z.string().max(2000).optional(),
  customerName: z.string().max(160).optional(),
  source: z.string().max(160).optional(),
  projectId: z.string().uuid(),
});
export const featureRequestRouter = router({
  create: protectedProcedure.input(fields).mutation(async ({ ctx, input }) => {
    await requireProjectAccess(ctx.db, input.projectId, ctx.user.id, true);
    return ctx.db.featureRequest.create({ data: { ...input, createdBy: ctx.user.id } });
  }),
  update: protectedProcedure
    .input(fields.partial().extend({ id: z.string().uuid() }))
    .mutation(async ({ ctx, input }) => {
      const current = await requireFeatureAccess(ctx.db, input.id, ctx.user.id, true);
      if (input.projectId) await requireProjectAccess(ctx.db, input.projectId, ctx.user.id, true);
      const { id, ...data } = input;
      return ctx.db.featureRequest.update({
        where: { id },
        data: { ...data, projectId: data.projectId ?? current.projectId },
      });
    }),
  delete: protectedProcedure
    .input(z.object({ id: z.string().uuid() }))
    .mutation(async ({ ctx, input }) => {
      await requireFeatureAccess(ctx.db, input.id, ctx.user.id, true);
      return ctx.db.featureRequest.delete({ where: { id: input.id } });
    }),
  list: protectedProcedure
    .input(
      z.object({
        projectId: z.string().uuid().optional(),
        search: z.string().max(160).default(""),
        status: status.optional(),
        priority: priority.optional(),
        page: z.number().int().min(1).default(1),
        pageSize: z.number().int().min(1).max(50).default(10),
      }),
    )
    .query(async ({ ctx, input }) => {
      const where = {
        projectId: input.projectId,
        status: input.status,
        priority: input.priority,
        OR: input.search
          ? [
              { title: { contains: input.search, mode: "insensitive" as const } },
              { description: { contains: input.search, mode: "insensitive" as const } },
            ]
          : undefined,
        project: {
          workspace: { organization: { memberships: { some: { userId: ctx.user.id } } } },
        },
      };
      const [items, total] = await Promise.all([
        ctx.db.featureRequest.findMany({
          where,
          include: { project: true, _count: { select: { clarifications: true, prds: true } } },
          orderBy: { updatedAt: "desc" },
          skip: (input.page - 1) * input.pageSize,
          take: input.pageSize,
        }),
        ctx.db.featureRequest.count({ where }),
      ]);
      return { items, total, page: input.page, pages: Math.ceil(total / input.pageSize) };
    }),
  get: protectedProcedure
    .input(z.object({ id: z.string().uuid() }))
    .query(async ({ ctx, input }) => {
      await requireFeatureAccess(ctx.db, input.id, ctx.user.id);
      return ctx.db.featureRequest.findUniqueOrThrow({
        where: { id: input.id },
        include: {
          project: true,
          clarifications: { orderBy: { createdAt: "asc" } },
          prds: { orderBy: { version: "desc" } },
          workflows: { orderBy: { createdAt: "desc" }, take: 5 },
        },
      });
    }),
  submit: protectedProcedure
    .input(z.object({ id: z.string().uuid() }))
    .mutation(async ({ ctx, input }) => {
      await requireFeatureAccess(ctx.db, input.id, ctx.user.id, true);
      const workflow = await ctx.db.workflowRun.create({
        data: { type: "CLARIFICATION", featureRequestId: input.id },
      });
      await inngest.send({
        name: "shipflow/clarification.requested",
        data: { featureRequestId: input.id, workflowId: workflow.id },
      });
      return workflow;
    }),
});
