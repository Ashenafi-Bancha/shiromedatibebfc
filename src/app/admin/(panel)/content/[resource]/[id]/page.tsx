import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { requirePermission } from "@/server/auth";
import { getResourceRecord, managedTeamIds, relationOptions } from "@/server/admin-data";
import { deleteResource, saveResource } from "@/server/actions/admin-crud";
import { resourceByKey } from "@/admin/resources";
import { toFormValues } from "@/admin/values";
import { AdminHeader, Flash, Panel, btnDanger, btnGhost } from "@/components/admin/ui";
import { ResourceForm } from "@/components/admin/ResourceForm";
import { ConfirmButton } from "@/components/admin/ConfirmButton";

export const metadata = { title: "Edit record" };

export default async function EditResource({ params, searchParams }: { params: Promise<{ resource: string; id: string }>; searchParams: Promise<{ saved?: string; error?: string }> }) {
  const { resource, id } = await params;
  const r = resourceByKey(resource);
  if (!r) notFound();
  const user = await requirePermission(r.permission);
  const rec = await getResourceRecord(r.key, decodeURIComponent(id));
  if (!rec || (r.softDelete && rec.archivedAt)) notFound();
  if (r.teamScoped && user.role === "TEAM_MANAGER" && !(await managedTeamIds(user.id)).includes(String(rec.teamId))) notFound();
  const sp = await searchParams;
  const relations = await relationOptions(r.key);
  const title = String(rec[r.columns[0].name] ?? r.singular);
  const publicPath = r.publicPath?.(rec);
  const recId = String(rec[r.idField ?? "id"]);

  return (
    <>
      <AdminHeader
        title={title.length > 60 ? title.slice(0, 57) + "…" : title}
        sub={`${r.singular}${rec.updatedAt instanceof Date ? ` · last updated ${rec.updatedAt.toLocaleString("en-GB", { timeZone: "Africa/Addis_Ababa" })}` : ""}`}
        back={{ href: `/admin/content/${r.key}`, label: r.label }}
        actions={publicPath && <Link href={publicPath} target="_blank" className={btnGhost}><ExternalLink className="h-3.5 w-3.5" aria-hidden /> View on site</Link>}
      />
      <Flash msg={sp.saved ? "Created. You can keep editing below." : sp.error === "in-use" ? "This record is still used elsewhere (for example by matches or players), so it can't be deleted. Unpublish it instead." : undefined} />
      <Panel className="max-w-4xl">
        <ResourceForm key={recId} action={saveResource.bind(null, r.key, recId)} fields={r.fields} values={toFormValues(r, rec)} relations={relations} isNew={false} singular={r.singular} />
      </Panel>
      {!r.noDelete && (
        <Panel title="Danger zone" className="mt-6 max-w-4xl border-danger/30">
          <form action={deleteResource.bind(null, r.key, recId)} className="flex flex-wrap items-center justify-between gap-4">
            <p className="text-sm text-chalk/60">{r.softDelete ? "Archiving hides this record everywhere but keeps its history." : "Deleting is permanent."}</p>
            <ConfirmButton className={btnDanger} message={r.softDelete ? `Archive this ${r.singular.toLowerCase()}?` : `Permanently delete this ${r.singular.toLowerCase()}? This cannot be undone.`}>
              {r.softDelete ? "Archive" : "Delete"}
            </ConfirmButton>
          </form>
        </Panel>
      )}
    </>
  );
}
