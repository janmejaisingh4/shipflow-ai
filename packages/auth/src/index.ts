import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { organization } from "better-auth/plugins";
import { toNextJsHandler } from "better-auth/next-js";
import { db } from "@repo/db";

const socialProviders = {
  ...(process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET
    ? { github: { clientId: process.env.GITHUB_CLIENT_ID, clientSecret: process.env.GITHUB_CLIENT_SECRET } }
    : {}),
  ...(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
    ? { google: { clientId: process.env.GOOGLE_CLIENT_ID, clientSecret: process.env.GOOGLE_CLIENT_SECRET } }
    : {}),
};

export const auth = betterAuth({
  appName: "ShipFlow AI",
  baseURL: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
  secret: process.env.BETTER_AUTH_SECRET,
  database: prismaAdapter(db, { provider: "postgresql" }),
  emailAndPassword: { enabled: true },
  socialProviders,
  plugins: [organization({ allowUserToCreateOrganization: true })],
});

export const signIn = auth.api.signInEmail;
export const signOut = auth.api.signOut;
export const getSession = auth.api.getSession;
export const authHandler = toNextJsHandler(auth);

export async function requireUser(headers: Headers) {
  const session = await auth.api.getSession({ headers });
  if (!session?.user) throw new Error("UNAUTHORIZED");
  return session.user;
}

export async function requireWorkspace(userId: string, workspaceId: string) {
  const workspace = await db.workspace.findFirst({
    where: { id: workspaceId, organization: { memberships: { some: { userId } } } },
    include: { organization: true },
  });
  if (!workspace) throw new Error("WORKSPACE_NOT_FOUND");
  return workspace;
}
