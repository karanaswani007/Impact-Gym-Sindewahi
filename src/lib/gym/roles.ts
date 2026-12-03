export const MANAGED_ROLES = ["member", "owner", "super_admin"] as const;

export type ManagedRole = (typeof MANAGED_ROLES)[number];
export type AdminRole = Exclude<ManagedRole, "member">;

export function canManageGym(role: ManagedRole | null): role is AdminRole {
  return role === "owner" || role === "super_admin";
}

export function canManageRoles(role: ManagedRole | null): boolean {
  return role === "super_admin";
}
