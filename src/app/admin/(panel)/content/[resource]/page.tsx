import Link from "next/link";
import { notFound } from "next/navigation";
import { Plus, Search } from "lucide-react";
import { requirePermission } from "@/server/auth";
import { listResource } from "@/server/admin-data";
import { resourceByKey } from "@/admin/resources";
import { cellValue } from "@/admin/values";
import { AdminHeader, DataList, Pagination, Pill, btnGhost, btnPrimary } from "@/components/admin/ui";

export async function generateMetadata({ params }: { params: Promise<{ resource: string }> }) {
  const r = resourceByKey((await params).resource);
  return { title: r?.label ?? "Not found" };
}

export default async function ResourceList({ params, searchParams }: { params: Promise<{ resource: string }>; searchParams: Promise<{ q?: string; page?: string }> }) {
  const { resource } = await params;
  const r = resourceByKey(resource);
  if (!r) notFound();
  const user = await requirePermission(r.permission);
  const sp = await searchParams;
  const q = sp.q?.trim().slice(0, 80);
  const { rows, total, page, pages } = await listResource(r.key, user, { q, page: Number(sp.page) || 1 });
  const idField = r.idField ?? "id";

  return (
    <>
      <AdminHeader
        title={r.label}
        sub={`${total} ${total === 1 ? "record" : "records"}${r.teamScoped && user.role === "TEAM_MANAGER" ? " · your assigned teams only" : ""}`}
        actions={!r.noCreate && <Link href={`/admin/content/${r.key}/new`} className={btnPrimary}><Plus className="h-4 w-4" aria-hidden /> New {r.singular.toLowerCase()}</Link>}
      />
      {r.searchField && (
        <form className="mb-6 flex max-w-md gap-2" role="search">
          <label htmlFor="q" className="sr-only">Search {r.label}</label>
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-chalk/40" aria-hidden />
            <input id="q" name="q" defaultValue={q} placeholder={`Search ${r.label.toLowerCase()}…`} className="field !py-2.5 !pl-9 text-sm" />
          </div>
          <button className={btnGhost}>Search</button>
        </form>
      )}
      <DataList
        rows={rows}
        rowHref={(row) => `/admin/content/${r.key}/${row[idField]}`}
        columns={r.columns.map((c) => ({
          label: c.label,
          cell: (row: Record<string, unknown>) => (c.type === "boolean" ? <Pill color={row[c.name] ? "#86C23A" : undefined}>{row[c.name] ? "Yes" : "No"}</Pill> : cellValue(row, c)),
        }))}
        empty={q ? <>Nothing matches “{q}”.</> : r.noCreate ? "No records." : <>No {r.label.toLowerCase()} yet. <Link href={`/admin/content/${r.key}/new`} className="text-sky underline">Add the first one</Link>.</>}
      />
      <Pagination page={page} pages={pages} base={`/admin/content/${r.key}${q ? `?q=${encodeURIComponent(q)}` : ""}`} />
    </>
  );
}
