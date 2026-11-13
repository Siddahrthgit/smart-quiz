import type { MembershipRole } from "./domain";

const rank: Record<MembershipRole, number> = {
  viewer: 10,
  member: 20,
  admin: 30,
  owner: 40,
};

export function hasMinimumRole(actual: MembershipRole, required: MembershipRole): boolean {
  return rank[actual] >= rank[required];
}

export function canManageWorkspace(role: MembershipRole): boolean {
  return hasMinimumRole(role, "admin");
}

export function canManageBilling(role: MembershipRole): boolean {
  return hasMinimumRole(role, "admin");
}

export function canDeleteWorkspace(role: MembershipRole): boolean {
  return role === "owner";
}
