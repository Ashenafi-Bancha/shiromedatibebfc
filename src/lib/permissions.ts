// Granular permissions. Roles are fixed (see prisma RoleKey); each role maps to a permission set.
// Server code must call `requirePermission`; hiding a link in the UI is never the security boundary.
export const PERMISSIONS = [
  "dashboard.view",
  "settings.manage",
  "users.manage",
  "teams.manage",
  "players.manage",
  "staff.manage",
  "matches.manage",
  "venues.manage",
  "news.manage",
  "media.manage",
  "stories.manage",
  "timeline.manage",
  "members.view",
  "members.manage",
  "levels.manage",
  "payments.verify",
  "sponsors.manage",
  "inquiries.manage",
  "campaigns.manage",
  "donations.verify",
  "supporters.manage",
  "messages.manage",
  "audit.view",
] as const;
export type Permission = (typeof PERMISSIONS)[number];

export type Role =
  | "SUPER_ADMIN"
  | "CLUB_ADMIN"
  | "TEAM_MANAGER"
  | "CONTENT_EDITOR"
  | "MEMBERSHIP_MANAGER"
  | "FINANCE_MANAGER"
  | "SPONSORSHIP_MANAGER"
  | "MEMBER";

export const ROLE_PERMISSIONS: Record<Role, readonly Permission[]> = {
  SUPER_ADMIN: PERMISSIONS,
  CLUB_ADMIN: PERMISSIONS.filter((p) => p !== "users.manage" && p !== "audit.view"),
  TEAM_MANAGER: ["dashboard.view", "players.manage", "matches.manage", "staff.manage"],
  CONTENT_EDITOR: ["dashboard.view", "news.manage", "media.manage", "stories.manage", "timeline.manage"],
  MEMBERSHIP_MANAGER: ["dashboard.view", "members.view", "members.manage", "levels.manage", "payments.verify"],
  FINANCE_MANAGER: ["dashboard.view", "campaigns.manage", "donations.verify", "payments.verify", "members.view"],
  SPONSORSHIP_MANAGER: ["dashboard.view", "sponsors.manage", "inquiries.manage", "supporters.manage"],
  MEMBER: [],
};

export const ROLE_LABELS: Record<Role, string> = {
  SUPER_ADMIN: "Super Admin",
  CLUB_ADMIN: "Club Administrator",
  TEAM_MANAGER: "Team Manager",
  CONTENT_EDITOR: "Content Editor",
  MEMBERSHIP_MANAGER: "Membership Manager",
  FINANCE_MANAGER: "Finance / Fundraising Manager",
  SPONSORSHIP_MANAGER: "Sponsorship Manager",
  MEMBER: "Member",
};

export function can(role: Role | undefined | null, perm: Permission) {
  if (!role) return false;
  return ROLE_PERMISSIONS[role].includes(perm);
}

export const isStaffRole = (role: Role) => role !== "MEMBER";
