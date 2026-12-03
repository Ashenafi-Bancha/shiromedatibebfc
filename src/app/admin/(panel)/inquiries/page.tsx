import type { InquiryStatus } from "@prisma/client";
import { requirePermission } from "@/server/auth";
import { db } from "@/server/db";
import { formatDate } from "@/lib/site";
import { AdminHeader, DataList, Pill, btnGhost } from "@/components/admin/ui";

export const metadata = { title: "Sponsorship inquiries" };

const STATUSES: InquiryStatus[] = ["NEW", "REVIEWED", "CONTACTED", "NEGOTIATION", "APPROVED", "REJECTED", "CLOSED"];

export default async function Inquiries({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  await requirePermission("inquiries.manage");
  const sp = await searchParams;
  const status = STATUSES.includes(sp.status as InquiryStatus) ? (sp.status as InquiryStatus) : undefined;
  const rows = await db.sponsorshipInquiry.findMany({ where: { status }, orderBy: { createdAt: "desc" }, take: 200, include: { package: { select: { name: true } }, assignee: { select: { name: true } } } });
  return (
    <>
      <AdminHeader title="Sponsorship inquiries" sub={`${rows.length} shown`} />
      <form className="mb-6 flex items-end gap-2">
        <div>
          <label htmlFor="status" className="eyebrow mb-1 block text-chalk/50">Status</label>
          <select id="status" name="status" defaultValue={status ?? ""} className="field !py-2 text-sm">
            <option value="">All</option>
            {STATUSES.map((s) => <option key={s} value={s}>{s.toLowerCase()}</option>)}
          </select>
        </div>
        <button className={btnGhost}>Filter</button>
      </form>
      <DataList
        rows={rows}
        rowHref={(r) => `/admin/inquiries/${r.id}`}
        columns={[
          { label: "Organisation", cell: (r) => r.organization },
          { label: "Contact", cell: (r) => r.contactPerson },
          { label: "Package", cell: (r) => r.package?.name ?? "—" },
          { label: "Status", cell: (r) => <Pill color={r.status === "NEW" ? "#1CB6DE" : r.status === "APPROVED" ? "#86C23A" : undefined}>{r.status.toLowerCase()}</Pill> },
          { label: "Assigned", cell: (r) => r.assignee?.name ?? "—" },
          { label: "Received", cell: (r) => formatDate(r.createdAt) },
        ]}
        empty="No sponsorship inquiries yet. They arrive from the form on the sponsorship page."
      />
    </>
  );
}
