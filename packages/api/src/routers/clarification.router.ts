import { z } from "zod";
import { protectedProcedure, router } from "../trpc";
import { requireFeatureAccess } from "../access";
import { inngest } from "@repo/workflow";
export const clarificationRouter = router({
  generateQuestions: protectedProcedure
    .input(z.object({ featureRequestId: z.string().uuid() }))
    .mutation(async ({ ctx, input }) => {
      await requireFeatureAccess(ctx.db, input.featureRequestId, ctx.user.id, true);
      const run = await ctx.db.workflowRun.create({
        data: { type: "CLARIFICATION", featureRequestId: input.featureRequestId },
      });
      await inngest.send({
        name: "shipflow/clarification.requested",
        data: { ...input, workflowId: run.id },
      });
      return run;
    }),
  answerQuestion: protectedProcedure
    .input(z.object({ id: z.string().uuid(), answer: z.string().min(1).max(5000) }))
    .mutation(async ({ ctx, input }) => {
      const q = await ctx.db.clarification.findUniqueOrThrow({ where: { id: input.id } });
      await requireFeatureAccess(ctx.db, q.featureRequestId, ctx.user.id, true);
      return ctx.db.clarification.update({
        where: { id: input.id },
        data: { answer: input.answer, resolved: true },
      });
    }),
  resolve: protectedProcedure
    .input(z.object({ featureRequestId: z.string().uuid() }))
    .mutation(async ({ ctx, input }) => {
      await requireFeatureAccess(ctx.db, input.featureRequestId, ctx.user.id, true);
      const unresolved = await ctx.db.clarification.count({
        where: { featureRequestId: input.featureRequestId, resolved: false },
      });
      if (unresolved) return { ready: false, unresolved };
      await ctx.db.featureRequest.update({
        where: { id: input.featureRequestId },
        data: { status: "READY_FOR_PRD" },
      });
      return { ready: true, unresolved: 0 };
    }),
});
