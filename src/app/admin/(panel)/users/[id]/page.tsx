import { notFound } from "next/navigation";
import { requirePermission } from "@/server/auth";
import { db } from "@/server/db";
import { ROLE_LABELS, ROLE_PERMISSIONS, type Role } from "@/lib/permissions";
import { AdminHeader, Flash, Panel } from "@/components/admin/ui";
import { UserForm } from "@/components/admin/UserForm";

export const metadata = { title: "Staff account" };

const ROLES = (Object.keys(ROLE_LABELS) as Role[]).filter((r) => r !== "MEMBER").map((r) => ({ value: r, label: ROLE_LABELS[r] }));

export default async function UserPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ msg?: string }> }) {
  await requirePermission("users.manage");
  const { id } = await params;
  const sp = await searchParams;
  const isNew = id === "new";
  const [u, teams] = await Promise.all([
    isNew ? null : db.user.findUnique({ where: { id }, include: { managedTeams: { select: { id: true } } } }),
    db.team.findMany({ where: { archivedAt: null }, orderBy: { order: "asc" }, select: { id: true, name: true } }),
  ]);
  if (!isNew && (!u || u.role === "MEMBER")) notFound();
  return (
    <>
      <AdminHeader title={u ? u.name : "New staff account"} back={{ href: "/admin/users", label: "Staff accounts" }} />
      <Flash msg={sp.msg} />
      <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
        <Panel>
          <UserForm id={u?.id ?? null} v={u ? { name: u.name, email: u.email, role: u.role, isActive: String(u.isActive) } : {}} roles={ROLES} teams={teams} managed={u?.managedTeams.map((t) => t.id) ?? []} />
        </Panel>
        <Panel title="What each role can do">
          <ul className="space-y-3 text-xs">
            {ROLES.map((r) => (
              <li key={r.value}>
                <p className="font-semibold text-chalk">{r.label}</p>
                <p className="text-chalk/55">{ROLE_PERMISSIONS[r.value as Role].join(", ")}</p>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </>
  );
}
