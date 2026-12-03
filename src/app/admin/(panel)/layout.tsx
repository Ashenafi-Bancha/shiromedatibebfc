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
  return (
    <AdminShell user={{ name: user.name, email: user.email, role: ROLE_LABELS[user.role] }} groups={groups} notifications={notifications.map((n) => ({ ...n, createdAt: n.createdAt.toISOString(), readAt: n.readAt?.toISOString() ?? null }))}>
      {children}
    </AdminShell>
  );
}
