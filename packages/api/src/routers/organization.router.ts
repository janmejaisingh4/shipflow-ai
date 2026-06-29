import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { protectedProcedure, router } from "../trpc";
const slugify = (v: string) =>
  v
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
const orgId = z.object({ organizationId: z.string().uuid() });
export const organizationRouter = router({
  createOrganization: protectedProcedure
    .input(z.object({ name: z.string().min(2), slug: z.string().min(2).optional() }))
    .mutation(({ ctx, input }) =>
      ctx.db.organization.create({
        data: {
          name: input.name,
          slug: input.slug ?? slugify(input.name),
          ownerId: ctx.user.id,
          memberships: { create: { userId: ctx.user.id, role: "OWNER" } },
        },
      }),
    ),
  listOrganizations: protectedProcedure.query(({ ctx }) =>
    ctx.db.organization.findMany({
      where: { memberships: { some: { userId: ctx.user.id } } },
      include: { _count: { select: { memberships: true, workspaces: true } } },
      orderBy: { createdAt: "asc" },
    }),
  ),
  getOrganization: protectedProcedure
    .input(orgId)
    .query(({ ctx, input }) =>
      ctx.db.organization.findFirstOrThrow({
        where: { id: input.organizationId, memberships: { some: { userId: ctx.user.id } } },
        include: { memberships: { include: { user: true } } },
      }),
    ),
  switchOrganization: protectedProcedure
    .input(orgId)
    .mutation(({ input }) => ({ activeOrganizationId: input.organizationId })),
  updateOrganization: protectedProcedure
    .input(orgId.extend({ name: z.string().min(2), logo: z.string().url().nullable().optional() }))
    .mutation(async ({ ctx, input }) => {
      await admin(ctx.db, input.organizationId, ctx.user.id);
      return ctx.db.organization.update({
        where: { id: input.organizationId },
        data: { name: input.name, logo: input.logo },
      });
    }),
  deleteOrganization: protectedProcedure.input(orgId).mutation(async ({ ctx, input }) => {
    const m = await admin(ctx.db, input.organizationId, ctx.user.id);
    if (m.role !== "OWNER") throw new TRPCError({ code: "FORBIDDEN" });
    return ctx.db.organization.delete({ where: { id: input.organizationId } });
  }),
  inviteMember: protectedProcedure
    .input(
      orgId.extend({
        email: z.string().email(),
        role: z.enum(["ADMIN", "DEVELOPER", "REVIEWER", "VIEWER"]),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      await admin(ctx.db, input.organizationId, ctx.user.id);
      const user = await ctx.db.user.findUnique({ where: { email: input.email } });
      if (!user) throw new TRPCError({ code: "NOT_FOUND" });
      return ctx.db.membership.create({
        data: { organizationId: input.organizationId, userId: user.id, role: input.role },
      });
    }),
  removeMember: protectedProcedure
    .input(orgId.extend({ userId: z.string().uuid() }))
    .mutation(async ({ ctx, input }) => {
      await admin(ctx.db, input.organizationId, ctx.user.id);
      return ctx.db.membership.delete({
        where: {
          organizationId_userId: { organizationId: input.organizationId, userId: input.userId },
        },
      });
    }),
});
async function admin(
  database: typeof import("@repo/db").db,
  organizationId: string,
  userId: string,
) {
  const m = await database.membership.findUnique({
    where: { organizationId_userId: { organizationId, userId } },
  });
  if (!m || !["OWNER", "ADMIN"].includes(m.role)) throw new TRPCError({ code: "FORBIDDEN" });
  return m;
}
