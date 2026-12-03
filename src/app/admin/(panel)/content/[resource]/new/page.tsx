import { notFound } from "next/navigation";
import { requirePermission } from "@/server/auth";
import { relationOptions } from "@/server/admin-data";
import { saveResource } from "@/server/actions/admin-crud";
import { resourceByKey } from "@/admin/resources";
import { AdminHeader, Panel } from "@/components/admin/ui";
import { ResourceForm } from "@/components/admin/ResourceForm";

export const metadata = { title: "New record" };

export default async function NewResource({ params }: { params: Promise<{ resource: string }> }) {
  const { resource } = await params;
  const r = resourceByKey(resource);
  if (!r || r.noCreate) notFound();
  await requirePermission(r.permission);
  const relations = await relationOptions(r.key);
  return (
    <>
      <AdminHeader title={`New ${r.singular.toLowerCase()}`} back={{ href: `/admin/content/${r.key}`, label: r.label }} />
      <Panel className="max-w-4xl">
        <ResourceForm action={saveResource.bind(null, r.key, null)} fields={r.fields} values={{}} relations={relations} isNew singular={r.singular} />
      </Panel>
    </>
  );
}
