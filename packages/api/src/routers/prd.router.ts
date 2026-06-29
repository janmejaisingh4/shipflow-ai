import { z } from "zod";
import { PDFDocument, StandardFonts } from "pdf-lib";
import { protectedProcedure, router } from "../trpc";
import { requireFeatureAccess, requirePrdAccess } from "../access";
import { inngest } from "@repo/workflow";
export const prdRouter = router({
  list: protectedProcedure.query(({ ctx }) =>
    ctx.db.pRD.findMany({
      where: {
        featureRequest: {
          project: {
            workspace: { organization: { memberships: { some: { userId: ctx.user.id } } } },
          },
        },
      },
      include: {
        featureRequest: { include: { project: true } },
        _count: { select: { tasks: true } },
      },
      orderBy: { updatedAt: "desc" },
    }),
  ),
  generate: protectedProcedure
    .input(z.object({ featureRequestId: z.string().uuid() }))
    .mutation(async ({ ctx, input }) => {
      await requireFeatureAccess(ctx.db, input.featureRequestId, ctx.user.id, true);
      const run = await ctx.db.workflowRun.create({
        data: { type: "PRD", featureRequestId: input.featureRequestId },
      });
      await inngest.send({
        name: "shipflow/prd.requested",
        data: { ...input, workflowId: run.id },
      });
      return run;
    }),
  get: protectedProcedure
    .input(z.object({ id: z.string().uuid() }))
    .query(async ({ ctx, input }) => {
      await requirePrdAccess(ctx.db, input.id, ctx.user.id);
      return ctx.db.pRD.findUniqueOrThrow({
        where: { id: input.id },
        include: { featureRequest: true, workflows: { orderBy: { createdAt: "desc" } } },
      });
    }),
  history: protectedProcedure
    .input(z.object({ featureRequestId: z.string().uuid() }))
    .query(async ({ ctx, input }) => {
      await requireFeatureAccess(ctx.db, input.featureRequestId, ctx.user.id);
      return ctx.db.pRD.findMany({
        where: { featureRequestId: input.featureRequestId },
        orderBy: { version: "desc" },
      });
    }),
  update: protectedProcedure
    .input(z.object({ id: z.string().uuid(), markdown: z.string().min(20) }))
    .mutation(async ({ ctx, input }) => {
      const prd = await requirePrdAccess(ctx.db, input.id, ctx.user.id, true);
      const latest = await ctx.db.pRD.findFirst({
        where: { featureRequestId: prd.featureRequestId },
        orderBy: { version: "desc" },
      });
      return ctx.db.pRD.create({
        data: {
          featureRequestId: prd.featureRequestId,
          markdown: input.markdown,
          version: (latest?.version ?? 0) + 1,
        },
      });
    }),
  exportMarkdown: protectedProcedure
    .input(z.object({ id: z.string().uuid() }))
    .query(async ({ ctx, input }) => {
      const prd = await requirePrdAccess(ctx.db, input.id, ctx.user.id);
      return {
        filename: `shipflow-prd-v${prd.version}.md`,
        mimeType: "text/markdown",
        content: prd.markdown,
      };
    }),
  exportPDF: protectedProcedure
    .input(z.object({ id: z.string().uuid() }))
    .query(async ({ ctx, input }) => {
      const prd = await requirePrdAccess(ctx.db, input.id, ctx.user.id);
      const pdf = await PDFDocument.create();
      const font = await pdf.embedFont(StandardFonts.Helvetica);
      let page = pdf.addPage();
      let y = 760;
      for (const raw of prd.markdown.split("\n")) {
        const line = raw.replace(/^#+\s*/, "").slice(0, 110);
        if (y < 50) {
          page = pdf.addPage();
          y = 760;
        }
        page.drawText(line, { x: 48, y, size: raw.startsWith("#") ? 14 : 9, font });
        y -= raw.startsWith("#") ? 24 : 14;
      }
      const bytes = await pdf.saveAsBase64();
      return {
        filename: `shipflow-prd-v${prd.version}.pdf`,
        mimeType: "application/pdf",
        content: bytes,
      };
    }),
});
