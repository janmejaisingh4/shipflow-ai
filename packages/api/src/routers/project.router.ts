import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { protectedProcedure, router } from "../trpc";
const pid = z.object({ projectId: z.string().uuid() });
export const projectRouter = router({
  createProject: protectedProcedure
    .input(
      z.object({
        workspaceId: z.string().uuid(),
        name: z.string().min(2),
        description: z.string().max(1000).optional(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      await access(ctx.db, input.workspaceId, ctx.user.id, false);
      return ctx.db.project.create({ data: input });
    }),
  listProjects: protectedProcedure
    .input(z.object({ workspaceId: z.string().uuid().optional() }).optional())
    .query(({ ctx, input }) =>
      ctx.db.project.findMany({
        where: {
          workspaceId: input?.workspaceId,
          workspace: { organization: { memberships: { some: { userId: ctx.user.id } } } },
        },
        include: { workspace: { include: { organization: true } } },
        orderBy: { updatedAt: "desc" },
      }),
    ),
  getProject: protectedProcedure
    .input(pid)
    .query(({ ctx, input }) =>
      ctx.db.project.findFirstOrThrow({
        where: {
          id: input.projectId,
          workspace: { organization: { memberships: { some: { userId: ctx.user.id } } } },
        },
        include: { workspace: true },
      }),
    ),
  updateProject: protectedProcedure
    .input(
      pid.extend({
        name: z.string().min(2).optional(),
        description: z.string().max(1000).nullable().optional(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const p = await owned(ctx.db, input.projectId, ctx.user.id);
      await access(ctx.db, p.workspaceId, ctx.user.id, false);
      const { projectId: id, ...data } = input;
      return ctx.db.project.update({ where: { id }, data });
    }),
  deleteProject: protectedProcedure.input(pid).mutation(async ({ ctx, input }) => {
    const p = await owned(ctx.db, input.projectId, ctx.user.id);
    await access(ctx.db, p.workspaceId, ctx.user.id, true);
    return ctx.db.project.delete({ where: { id: input.projectId } });
  }),
});
async function owned(database: typeof import("@repo/db").db, id: string, userId: string) {
  const p = await database.project.findFirst({
    where: { id, workspace: { organization: { memberships: { some: { userId } } } } },
  });
  if (!p) throw new TRPCError({ code: "NOT_FOUND" });
  return p;
}
async function access(
  database: typeof import("@repo/db").db,
  workspaceId: string,
  userId: string,
  remove: boolean,
) {
  const w = await database.workspace.findFirst({
    where: { id: workspaceId },
    include: { organization: { include: { memberships: { where: { userId } } } } },
  });
  const role = w?.organization.memberships[0]?.role;
  if (!role || role === "VIEWER" || (remove && !["OWNER", "ADMIN"].includes(role)))
    throw new TRPCError({ code: "FORBIDDEN" });
}
