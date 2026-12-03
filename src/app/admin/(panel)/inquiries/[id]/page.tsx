import { notFound } from "next/navigation";
import { requirePermission } from "@/server/auth";
import { db } from "@/server/db";
import { updateInquiry } from "@/server/actions/admin";
import { AdminHeader, Flash, Panel, btnPrimary } from "@/components/admin/ui";
import { PendingButton } from "@/components/admin/ConfirmButton";

export const metadata = { title: "Inquiry" };

const STATUSES = ["NEW", "REVIEWED", "CONTACTED", "NEGOTIATION", "APPROVED", "REJECTED", "CLOSED"];

export default async function Inquiry({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ msg?: string }> }) {
  await requirePermission("inquiries.manage");
  const { id } = await params;
  const sp = await searchParams;
  const [q, staff] = await Promise.all([
    db.sponsorshipInquiry.findUnique({ where: { id }, include: { package: { select: { name: true } } } }),
    db.user.findMany({ where: { isActive: true, role: { in: ["SUPER_ADMIN", "CLUB_ADMIN", "SPONSORSHIP_MANAGER"] } }, select: { id: true, name: true }, orderBy: { name: "asc" } }),
  ]);
  if (!q) notFound();
  const rows: [string, React.ReactNode][] = [
    ["Contact person", q.contactPerson],
    ["Email", <a key="e" href={`mailto:${q.email}`} className="text-sky underline">{q.email}</a>],
    ["Phone", <a key="p" href={`tel:${q.phone}`} className="text-sky underline">{q.phone}</a>],
    ["Organisation type", q.orgType],
    ["Package of interest", q.package?.name ?? "—"],
    ["Proposed support", q.proposedSupport ?? "—"],
    ["Website", q.website ?? "—"],
    ["Prefers contact by", q.preferredContact],
    ["Received", q.createdAt.toLocaleString("en-GB", { timeZone: "Africa/Addis_Ababa" })],
  ];
  return (
    <>
      <AdminHeader title={q.organization} back={{ href: "/admin/inquiries", label: "Inquiries" }} />
      <Flash msg={sp.msg} />
      <div className="grid gap-6 xl:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          <Panel title="Message"><p className="whitespace-pre-line text-sm leading-relaxed">{q.message}</p></Panel>
          <Panel title="Internal notes">
            {q.internalNotes ? <p className="whitespace-pre-line text-sm text-chalk/80">{q.internalNotes}</p> : <p className="text-sm text-chalk/50">No notes yet.</p>}
          </Panel>
        </div>
        <div className="space-y-6">
          <Panel title="Details">
            <dl className="space-y-2 text-sm">
              {rows.map(([k, v]) => (
                <div key={k} className="grid gap-0.5 sm:grid-cols-[130px_1fr] sm:gap-2"><dt className="text-chalk/50">{k}</dt><dd className="break-words">{v}</dd></div>
              ))}
            </dl>
          </Panel>
          <Panel title="Update">
            <form action={updateInquiry.bind(null, q.id)} className="space-y-3">
              <div>
                <label htmlFor="status" className="eyebrow mb-1 block text-chalk/50">Status</label>
                <select id="status" name="status" defaultValue={q.status} className="field !py-2 text-sm">
                  {STATUSES.map((s) => <option key={s} value={s}>{s.toLowerCase()}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="assigneeId" className="eyebrow mb-1 block text-chalk/50">Assigned to</label>
                <select id="assigneeId" name="assigneeId" defaultValue={q.assigneeId ?? ""} className="field !py-2 text-sm">
                  <option value="">Unassigned</option>
                  {staff.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="addNote" className="eyebrow mb-1 block text-chalk/50">Add a note</label>
                <textarea id="addNote" name="addNote" rows={3} maxLength={2000} className="field text-sm" />
              </div>
              <PendingButton className={btnPrimary}>Save</PendingButton>
            </form>
          </Panel>
        </div>
      </div>
    </>
  );
}
