import { TRPCError } from "@trpc/server";
import type { db } from "@repo/db";
export async function requireProjectAccess(
  database: typeof db,
  projectId: string,
  userId: string,
  write = false,
) {
  const project = await database.project.findFirst({
    where: { id: projectId, workspace: { organization: { memberships: { some: { userId } } } } },
    include: {
      workspace: { include: { organization: { include: { memberships: { where: { userId } } } } } },
    },
  });
  const role = project?.workspace.organization.memberships[0]?.role;
  if (!project || !role || (write && role === "VIEWER")) throw new TRPCError({ code: "FORBIDDEN" });
  return { project, role };
}
export async function requireFeatureAccess(
  database: typeof db,
  featureRequestId: string,
  userId: string,
  write = false,
) {
  const request = await database.featureRequest.findUnique({ where: { id: featureRequestId } });
  if (!request) throw new TRPCError({ code: "NOT_FOUND" });
  await requireProjectAccess(database, request.projectId, userId, write);
  return request;
}
export async function requirePrdAccess(
  database: typeof db,
  prdId: string,
  userId: string,
  write = false,
) {
  const prd = await database.pRD.findUnique({
    where: { id: prdId },
    include: { featureRequest: true },
  });
  if (!prd) throw new TRPCError({ code: "NOT_FOUND" });
  await requireProjectAccess(database, prd.featureRequest.projectId, userId, write);
  return prd;
}
