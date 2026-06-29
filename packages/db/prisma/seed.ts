import { MembershipRole, PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const admin = await prisma.user.upsert({
    where: { email: "admin@shipflow.ai" },
    update: {},
    create: { name: "Demo Admin", email: "admin@shipflow.ai", emailVerified: true },
  });
  const organization = await prisma.organization.upsert({
    where: { slug: "demo-organization" },
    update: {},
    create: { name: "Demo Organization", slug: "demo-organization", ownerId: admin.id },
  });
  await prisma.membership.upsert({
    where: { organizationId_userId: { organizationId: organization.id, userId: admin.id } },
    update: { role: MembershipRole.OWNER },
    create: { organizationId: organization.id, userId: admin.id, role: MembershipRole.OWNER },
  });
  const workspace = await prisma.workspace.upsert({
    where: { organizationId_name: { organizationId: organization.id, name: "Demo Workspace" } },
    update: {},
    create: { name: "Demo Workspace", organizationId: organization.id },
  });
  await prisma.project.upsert({
    where: { workspaceId_name: { workspaceId: workspace.id, name: "Demo Project" } },
    update: {},
    create: { name: "Demo Project", description: "Your first ShipFlow project", workspaceId: workspace.id },
  });
}

main().finally(() => prisma.$disconnect());
