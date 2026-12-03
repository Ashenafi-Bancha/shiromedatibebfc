import Link from "next/link";
import { Plus } from "lucide-react";
import { requirePermission } from "@/server/auth";
import { db } from "@/server/db";
import { ROLE_LABELS } from "@/lib/permissions";
import { formatDate } from "@/lib/site";
import { AdminHeader, DataList, Pill, btnPrimary } from "@/components/admin/ui";

export const metadata = { title: "Staff accounts" };

export default async function Users() {
  await requirePermission("users.manage");
  const rows = await db.user.findMany({ where: { role: { not: "MEMBER" } }, orderBy: [{ isActive: "desc" }, { name: "asc" }], select: { id: true, name: true, email: true, role: true, isActive: true, lastLoginAt: true } });
  return (
    <>
      <AdminHeader title="Staff accounts" sub="Member accounts are managed from Members." actions={<Link href="/admin/users/new" className={btnPrimary}><Plus className="h-4 w-4" aria-hidden /> New staff account</Link>} />
      <DataList
        rows={rows}
        rowHref={(u) => `/admin/users/${u.id}`}
        columns={[
          { label: "Name", cell: (u) => u.name },
          { label: "Email", cell: (u) => u.email },
          { label: "Role", cell: (u) => ROLE_LABELS[u.role] },
          { label: "Status", cell: (u) => <Pill color={u.isActive ? "#86C23A" : "#ff5a4e"}>{u.isActive ? "active" : "disabled"}</Pill> },
          { label: "Last sign-in", cell: (u) => (u.lastLoginAt ? formatDate(u.lastLoginAt) : "Never") },
        ]}
        empty="No staff accounts."
      />
    </>
  );
}
