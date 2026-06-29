import { initTRPC, TRPCError } from "@trpc/server";
import { auth } from "@repo/auth";
import { db } from "@repo/db";
import { z } from "zod";

export async function createContext(options?: {
  req?: { headers: Record<string, string | string[] | undefined> };
}) {
  const headers = new Headers();
  for (const [key, value] of Object.entries(options?.req?.headers ?? {}))
    if (typeof value === "string") headers.set(key, value);
    else if (value) headers.set(key, value.join(","));
  const session = await auth.api.getSession({ headers }).catch(() => null);
  return { db, session, headers };
}
export type Context = Awaited<ReturnType<typeof createContext>>;
const t = initTRPC.context<Context>().create();
export const router = t.router;
export const publicProcedure = t.procedure;
export const protectedProcedure = t.procedure.use(({ ctx, next }) => {
  if (!ctx.session?.user) throw new TRPCError({ code: "UNAUTHORIZED" });
  return next({ ctx: { ...ctx, user: ctx.session.user } });
});
export const organizationProcedure = protectedProcedure
  .input(z.object({ organizationId: z.string().uuid() }))
  .use(async ({ ctx, input, next }) => {
    const membership = await ctx.db.membership.findUnique({
      where: {
        organizationId_userId: { organizationId: input.organizationId, userId: ctx.user.id },
      },
    });
    if (!membership) throw new TRPCError({ code: "FORBIDDEN" });
    return next({ ctx: { ...ctx, membership } });
  });
export const workspaceProcedure = protectedProcedure
  .input(z.object({ workspaceId: z.string().uuid() }))
  .use(async ({ ctx, input, next }) => {
    const workspace = await ctx.db.workspace.findFirst({
      where: {
        id: input.workspaceId,
        organization: { memberships: { some: { userId: ctx.user.id } } },
      },
    });
    if (!workspace) throw new TRPCError({ code: "FORBIDDEN" });
    return next({ ctx: { ...ctx, workspace } });
  });
