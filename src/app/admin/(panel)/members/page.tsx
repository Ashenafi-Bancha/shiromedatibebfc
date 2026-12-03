import Link from "next/link";
import { Download } from "lucide-react";
import { requirePermission } from "@/server/auth";
import { db } from "@/server/db";
import { can } from "@/lib/permissions";
import { formatDate } from "@/lib/site";
import { STATUS_LABEL } from "@/server/membership";
import { memberWhere, STATUS_COLOR } from "@/admin/members";
import { bulkMembershipStatus } from "@/server/actions/admin";
import { PAGE_SIZE } from "@/server/admin-data";
import { AdminHeader, DataList, Flash, Pagination, Pill, btnGhost } from "@/components/admin/ui";
import { PendingButton } from "@/components/admin/ConfirmButton";

export const metadata = { title: "Members" };

export default async function Members({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const user = await requirePermission("members.view");
  const sp = await searchParams;
  const where = memberWhere(sp);
  const page = Math.max(1, Number(sp.page) || 1);
  const [rows, total, levels] = await Promise.all([
    db.membership.findMany({ where, orderBy: { createdAt: "desc" }, skip: (page - 1) * PAGE_SIZE, take: PAGE_SIZE, include: { level: { select: { name: true } } } }),
    db.membership.count({ where }),
    db.membershipLevel.findMany({ orderBy: { order: "asc" }, select: { id: true, name: true } }),
  ]);
  const qs = new URLSearchParams(Object.entries(sp).filter(([k, v]) => v && k !== "page" && k !== "msg") as [string, string][]).toString();

  return (
    <>
      <AdminHeader
        title="Members"
        sub={`${total} matching ${total === 1 ? "record" : "records"}`}
        actions={
          <>
            <a href={`/api/admin/export/members${qs ? `?${qs}` : ""}`} className={btnGhost}><Download className="h-3.5 w-3.5" aria-hidden /> Export CSV</a>
            {can(user.role, "members.manage") && (
              <form action={bulkMembershipStatus}>
                <input type="hidden" name="back" value="/admin/members" />
                <PendingButton className={btnGhost}>Expire overdue</PendingButton>
              </form>
            )}
          </>
        }
      />
      <Flash msg={sp.msg} />
      <form className="mb-6 grid gap-3 rounded-md border border-white/10 bg-ink p-4 sm:grid-cols-2 lg:grid-cols-6" role="search">
        <div className="lg:col-span-2">
          <label htmlFor="q" className="eyebrow mb-1 block text-chalk/50">Search</label>
          <input id="q" name="q" defaultValue={sp.q} placeholder="Name, member no., phone, email" className="field !py-2 text-sm" />
        </div>
        <div>
          <label htmlFor="status" className="eyebrow mb-1 block text-chalk/50">Status</label>
          <select id="status" name="status" defaultValue={sp.status ?? ""} className="field !py-2 text-sm">
            <option value="">All</option>
            {Object.entries(STATUS_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="level" className="eyebrow mb-1 block text-chalk/50">Level</label>
          <select id="level" name="level" defaultValue={sp.level ?? ""} className="field !py-2 text-sm">
            <option value="">All</option>
            {levels.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="from" className="eyebrow mb-1 block text-chalk/50">Applied from</label>
          <input id="from" name="from" type="date" defaultValue={sp.from} className="field !py-2 text-sm" />
        </div>
        <div>
          <label htmlFor="to" className="eyebrow mb-1 block text-chalk/50">Applied to</label>
          <input id="to" name="to" type="date" defaultValue={sp.to} className="field !py-2 text-sm" />
        </div>
        <div className="flex gap-2 sm:col-span-2 lg:col-span-6">
          <button className={btnGhost}>Apply filters</button>
          {qs && <Link href="/admin/members" className={`${btnGhost} border-transparent`}>Clear</Link>}
        </div>
      </form>
      <DataList
        rows={rows}
        rowHref={(m) => `/admin/members/${m.id}`}
        columns={[
          { label: "Member", cell: (m) => m.fullName },
          { label: "Member no.", cell: (m) => <span className="font-mono text-xs">{m.memberNumber ?? "—"}</span> },
          { label: "Level", cell: (m) => m.level.name },
          { label: "Status", cell: (m) => <Pill color={STATUS_COLOR[m.status]}>{STATUS_LABEL[m.status]}</Pill> },
          { label: "Applied", cell: (m) => formatDate(m.createdAt) },
          { label: "Expires", cell: (m) => (m.expiresAt ? formatDate(m.expiresAt) : "—") },
        ]}
        empty={qs ? "No members match these filters." : "No membership applications yet."}
      />
      <Pagination page={page} pages={Math.max(1, Math.ceil(total / PAGE_SIZE))} base={`/admin/members${qs ? `?${qs}` : ""}`} />
    </>
  );
}
