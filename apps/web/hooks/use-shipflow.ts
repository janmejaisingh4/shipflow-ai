"use client";
import { useSession } from "@repo/auth/client";
import { trpc } from "~/trpc/client";
export const useCurrentUser = () => useSession();
export const useOrganization = () => trpc.organization.listOrganizations.useQuery();
export const useWorkspace = (organizationId?: string) => trpc.workspace.listWorkspaces.useQuery({ organizationId });
export const useProjects = (workspaceId?: string) => trpc.project.listProjects.useQuery({ workspaceId });
export function useMembership() { const session = useSession(); const orgs = trpc.organization.listOrganizations.useQuery(undefined, { enabled: Boolean(session.data) }); return { user: session.data?.user, organizations: orgs.data ?? [], isPending: session.isPending || orgs.isLoading }; }
