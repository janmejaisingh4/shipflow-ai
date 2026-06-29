import type { MembershipRole } from "@repo/db";
const elevated: MembershipRole[] = ["OWNER", "ADMIN"];
export const canEditProject = (role: MembershipRole) => role !== "VIEWER";
export const canDeleteProject = (role: MembershipRole) => elevated.includes(role);
export const canInviteUsers = (role: MembershipRole) => elevated.includes(role);
export const canManageWorkspace = (role: MembershipRole) => elevated.includes(role);
