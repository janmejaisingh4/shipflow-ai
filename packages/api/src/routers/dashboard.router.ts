import { protectedProcedure, router } from "../trpc";
export const dashboardRouter = router({
  stats: protectedProcedure.query(async ({ ctx }) => {
    const org = { memberships: { some: { userId: ctx.user.id } } };
    const [organizations, workspaces, projects, members] = await Promise.all([
      ctx.db.organization.count({ where: org }),
      ctx.db.workspace.count({ where: { organization: org } }),
      ctx.db.project.count({ where: { workspace: { organization: org } } }),
      ctx.db.membership.count({ where: { organization: org } }),
    ]);
    return { organizations, workspaces, projects, members };
  }),
  activity: protectedProcedure.query(async ({ ctx }) => {
    const rows = await ctx.db.project.findMany({
      where: { workspace: { organization: { memberships: { some: { userId: ctx.user.id } } } } },
      take: 5,
      orderBy: { updatedAt: "desc" },
      include: { workspace: true },
    });
    return rows.map((p) => ({
      id: p.id,
      label: `${p.name} was updated`,
      detail: p.workspace.name,
      at: p.updatedAt,
    }));
  }),
  recentProjects: protectedProcedure.query(({ ctx }) =>
    ctx.db.project.findMany({
      where: { workspace: { organization: { memberships: { some: { userId: ctx.user.id } } } } },
      take: 5,
      orderBy: { updatedAt: "desc" },
      include: { workspace: { include: { organization: true } } },
    }),
  ),
});
