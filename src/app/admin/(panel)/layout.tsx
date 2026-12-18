import type { Metadata } from "next";
import { requireStaff } from "@/server/auth";
import { db, safe } from "@/server/db";
import { can, ROLE_LABELS, ROLE_PERMISSIONS } from "@/lib/permissions";
import { ADMIN_NAV, NAV_GROUP_ORDER } from "@/admin/nav";
import { AdminShell } from "@/components/admin/AdminShell";

export const metadata: Metadata = { title: { default: "Admin", template: "%s · Admin · Shiromeda Tibeb FC" }, robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireStaff();
  const nav = ADMIN_NAV.filter((n) => can(user.role, n.permission));
  const groups = NAV_GROUP_ORDER.map((g) => ({ group: g, items: nav.filter((n) => n.group === g).map(({ href, label }) => ({ href, label })) })).filter((g) => g.items.length);
  const perms = [...ROLE_PERMISSIONS[user.role]];
  const notifications = await safe(
    () =>
      db.notification.findMany({
        where: { OR: [{ userId: user.id }, { userId: null, permission: { in: perms } }] },
        orderBy: { createdAt: "desc" },
        take: 12,
        select: { id: true, title: true, body: true, href: true, createdAt: true, readAt: true },
      }),
    [],
  );
  // Counts of items waiting for action, shown next to the menu links.
  const count = (perm: Parameters<typeof can>[1], q: () => Promise<number>) => (can(user.role, perm) ? safe(q, 0) : Promise.resolve(0));
  const [payments, donations, inquiries, messages, review] = await Promise.all([
    count("payments.verify", () => db.membershipPayment.count({ where: { status: "SUBMITTED" } })),
    count("donations.verify", () => db.donation.count({ where: { status: "SUBMITTED" } })),
    count("inquiries.manage", () => db.sponsorshipInquiry.count({ where: { status: "NEW" } })),
    count("messages.manage", () => db.contactMessage.count({ where: { status: "NEW" } })),
    count("members.view", () => db.membership.count({ where: { status: { in: ["UNDER_REVIEW", "RENEWAL_PENDING"] } } })),
  ]);
  const badges = { "/admin/payments": payments, "/admin/donations": donations, "/admin/inquiries": inquiries, "/admin/messages": messages, "/admin/members": review };
  return (
    <AdminShell badges={badges} user={{ name: user.name, email: user.email, role: ROLE_LABELS[user.role] }} groups={groups} notifications={notifications.map((n) => ({ ...n, createdAt: n.createdAt.toISOString(), readAt: n.readAt?.toISOString() ?? null }))}>
      {children}
    </AdminShell>
  );
}
