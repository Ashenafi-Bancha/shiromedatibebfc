import { requirePermission } from "@/server/auth";
import { db } from "@/server/db";
import { AdminHeader, DataList, Pagination, btnGhost } from "@/components/admin/ui";

export const metadata = { title: "Audit log" };
const SIZE = 50;

export default async function Audit({ searchParams }: { searchParams: Promise<{ page?: string; entity?: string; q?: string }> }) {
  await requirePermission("audit.view");
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  const where = {
    ...(sp.entity ? { entity: sp.entity } : {}),
    ...(sp.q ? { action: { contains: sp.q.slice(0, 60), mode: "insensitive" as const } } : {}),
  };
  const [rows, total, entities] = await Promise.all([
    db.auditLog.findMany({ where, orderBy: { createdAt: "desc" }, skip: (page - 1) * SIZE, take: SIZE, include: { actor: { select: { name: true } } } }),
    db.auditLog.count({ where }),
    db.auditLog.findMany({ distinct: ["entity"], select: { entity: true }, orderBy: { entity: "asc" } }),
  ]);
  const qs = new URLSearchParams(Object.entries({ entity: sp.entity, q: sp.q }).filter(([, v]) => v) as [string, string][]).toString();
  return (
    <>
      <AdminHeader title="Audit log" sub={`${total} entries · every important admin action is recorded`} />
      <form className="mb-6 flex flex-wrap items-end gap-2">
        <div>
          <label htmlFor="entity" className="eyebrow mb-1 block text-chalk/50">Area</label>
          <select id="entity" name="entity" defaultValue={sp.entity ?? ""} className="field !py-2 text-sm">
            <option value="">All</option>
            {entities.map((e) => <option key={e.entity} value={e.entity}>{e.entity}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="q" className="eyebrow mb-1 block text-chalk/50">Action contains</label>
          <input id="q" name="q" defaultValue={sp.q} className="field !py-2 text-sm" />
        </div>
        <button className={btnGhost}>Filter</button>
      </form>
      <DataList
        rows={rows}
        columns={[
          { label: "When", cell: (r) => <span className="font-mono text-xs">{r.createdAt.toLocaleString("en-GB", { timeZone: "Africa/Addis_Ababa" })}</span> },
          { label: "Who", cell: (r) => r.actor?.name ?? "System / visitor" },
          { label: "Action", cell: (r) => r.action },
          { label: "Area", cell: (r) => r.entity },
          { label: "Record", cell: (r) => <span className="font-mono text-[11px] text-chalk/60">{r.entityId ?? "—"}</span> },
          { label: "Details", cell: (r) => <span className="font-mono text-[11px] text-chalk/60">{r.meta ? JSON.stringify(r.meta).slice(0, 80) : ""}</span> },
        ]}
        empty="Nothing recorded yet."
      />
      <Pagination page={page} pages={Math.max(1, Math.ceil(total / SIZE))} base={`/admin/audit${qs ? `?${qs}` : ""}`} />
    </>
  );
}
