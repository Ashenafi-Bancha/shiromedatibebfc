import type { Permission } from "@/lib/permissions";
import { RESOURCES } from "./resources";

export type NavItem = { href: string; label: string; permission: Permission; group: string };

export const ADMIN_NAV: NavItem[] = [
  { href: "/admin", label: "Overview", permission: "dashboard.view", group: "Dashboard" },
  { href: "/admin/members", label: "Members", permission: "members.view", group: "Membership" },
  { href: "/admin/payments", label: "Payment verification", permission: "payments.verify", group: "Membership" },
  { href: "/admin/donations", label: "Donations", permission: "donations.verify", group: "Fundraising" },
  { href: "/admin/inquiries", label: "Sponsorship inquiries", permission: "inquiries.manage", group: "Commercial" },
  { href: "/admin/messages", label: "Contact messages", permission: "messages.manage", group: "Community" },
  ...RESOURCES.map((r) => ({ href: `/admin/content/${r.key}`, label: r.label, permission: r.permission, group: r.group })),
  { href: "/admin/settings", label: "Club & site settings", permission: "settings.manage", group: "System" },
  { href: "/admin/users", label: "Staff accounts", permission: "users.manage", group: "System" },
  { href: "/admin/audit", label: "Audit log", permission: "audit.view", group: "System" },
];

export const NAV_GROUP_ORDER = ["Dashboard", "Membership", "Fundraising", "Commercial", "Community", "Football", "Content", "Club", "System"];
