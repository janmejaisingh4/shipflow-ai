import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { protectedProcedure, router } from "../trpc";
const wid = z.object({ workspaceId: z.string().uuid() });
export const workspaceRouter = router({
  createWorkspace: protectedProcedure
    .input(z.object({ organizationId: z.string().uuid(), name: z.string().min(2) }))
    .mutation(async ({ ctx, input }) => {
      await member(ctx.db, input.organizationId, ctx.user.id, true);
      return ctx.db.workspace.create({ data: input });
    }),
  listWorkspaces: protectedProcedure
    .input(z.object({ organizationId: z.string().uuid().optional() }).optional())
    .query(({ ctx, input }) =>
      ctx.db.workspace.findMany({
        where: {
          organizationId: input?.organizationId,
          organization: { memberships: { some: { userId: ctx.user.id } } },
        },
        include: { _count: { select: { projects: true } }, organization: true },
      }),
    ),
  getWorkspace: protectedProcedure
    .input(wid)
    .query(({ ctx, input }) =>
      ctx.db.workspace.findFirstOrThrow({
        where: {
          id: input.workspaceId,
          organization: { memberships: { some: { userId: ctx.user.id } } },
        },
        include: { projects: true, organization: true },
      }),
    ),
  updateWorkspace: protectedProcedure
    .input(wid.extend({ name: z.string().min(2) }))
    .mutation(async ({ ctx, input }) => {
      const w = await visible(ctx.db, input.workspaceId, ctx.user.id);
      await member(ctx.db, w.organizationId, ctx.user.id, true);
      return ctx.db.workspace.update({
        where: { id: input.workspaceId },
        data: { name: input.name },
      });
    }),
  deleteWorkspace: protectedProcedure.input(wid).mutation(async ({ ctx, input }) => {
    const w = await visible(ctx.db, input.workspaceId, ctx.user.id);
    await member(ctx.db, w.organizationId, ctx.user.id, true);
    return ctx.db.workspace.delete({ where: { id: input.workspaceId } });
  }),
});
async function visible(database: typeof import("@repo/db").db, id: string, userId: string) {
  const w = await database.workspace.findFirst({
    where: { id, organization: { memberships: { some: { userId } } } },
  });
  if (!w) throw new TRPCError({ code: "NOT_FOUND" });
  return w;
}
async function member(
  database: typeof import("@repo/db").db,
  organizationId: string,
  userId: string,
  manage = false,
) {
  const m = await database.membership.findUnique({
    where: { organizationId_userId: { organizationId, userId } },
  });
  if (!m || (manage && !["OWNER", "ADMIN"].includes(m.role)))
    throw new TRPCError({ code: "FORBIDDEN" });
  return m;
}
