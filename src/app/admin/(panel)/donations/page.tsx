import Link from "next/link";
import { Download } from "lucide-react";
import { requirePermission } from "@/server/auth";
import { db } from "@/server/db";
import { birr } from "@/lib/site";
import { publicUrl } from "@/server/storage";
import { verifyDonation } from "@/server/actions/admin";
import { AdminHeader, Empty, Flash, Pill, Stat, btnDanger, btnGhost, btnGreen } from "@/components/admin/ui";
import { ConfirmButton, PendingButton } from "@/components/admin/ConfirmButton";

export const metadata = { title: "Donations" };

const dt = (d: Date) => d.toLocaleString("en-GB", { timeZone: "Africa/Addis_Ababa", dateStyle: "medium", timeStyle: "short" });

export default async function Donations({ searchParams }: { searchParams: Promise<{ msg?: string; status?: string; campaign?: string }> }) {
  await requirePermission("donations.verify");
  const sp = await searchParams;
  const status = sp.status === "VERIFIED" || sp.status === "REJECTED" ? sp.status : "SUBMITTED";
  const campaignId = sp.campaign || undefined;
  const [rows, campaigns, totals] = await Promise.all([
    db.donation.findMany({ where: { status, campaignId }, orderBy: { createdAt: status === "SUBMITTED" ? "asc" : "desc" }, take: 100, include: { campaign: { select: { title: true } }, verifiedBy: { select: { name: true } } } }),
    db.fundraisingCampaign.findMany({ orderBy: { createdAt: "desc" }, select: { id: true, title: true } }),
    db.donation.groupBy({ by: ["campaignId"], where: { status: "VERIFIED" }, _sum: { amount: true }, _count: true }),
  ]);
  const title = Object.fromEntries(campaigns.map((c) => [c.id, c.title]));
  const qs = new URLSearchParams({ status, ...(campaignId ? { campaign: campaignId } : {}) }).toString();

  return (
    <>
      <AdminHeader
        title="Donations"
        sub="Only verified contributions count toward public campaign totals."
        actions={<a href={`/api/admin/export/donations?${qs}`} className={btnGhost}><Download className="h-3.5 w-3.5" aria-hidden /> Export CSV</a>}
      />
      <Flash msg={sp.msg} />
      {totals.length > 0 && (
        <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {totals.map((t) => <Stat key={t.campaignId ?? "general"} label={t.campaignId ? title[t.campaignId] ?? "Campaign" : "General support"} value={birr(t._sum.amount ?? 0)} />)}
        </div>
      )}
      <form className="mb-6 flex flex-wrap items-end gap-2">
        <div>
          <label htmlFor="status" className="eyebrow mb-1 block text-chalk/50">Status</label>
          <select id="status" name="status" defaultValue={status} className="field !py-2 text-sm">
            <option value="SUBMITTED">To verify</option>
            <option value="VERIFIED">Verified</option>
            <option value="REJECTED">Rejected</option>
          </select>
        </div>
        <div>
          <label htmlFor="campaign" className="eyebrow mb-1 block text-chalk/50">Campaign</label>
          <select id="campaign" name="campaign" defaultValue={campaignId ?? ""} className="field !py-2 text-sm">
            <option value="">All</option>
            {campaigns.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
          </select>
        </div>
        <button className={btnGhost}>Filter</button>
      </form>
      {rows.length ? (
        <ul className="space-y-3">
          {rows.map((d) => (
            <li key={d.id} className="rounded-md border border-white/10 bg-ink p-4 text-sm">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-medium">{d.donorName || "Name not given"}{d.anonymous && <span className="ml-2 text-xs text-chalk/50">(wishes to stay anonymous)</span>}</p>
                  <p className="text-chalk/60">{d.campaign?.title ?? "General support"} · {dt(d.createdAt)}</p>
                  <p className="text-chalk/60">{[d.email, d.phone].filter(Boolean).join(" · ")}</p>
                </div>
                <p className="display text-2xl">{birr(d.amount)}</p>
              </div>
              <p className="mt-2">{d.method} · ref <span className="font-mono">{d.reference}</span>{d.receiptKey && <> · <a href={publicUrl(d.receiptKey)} target="_blank" rel="noopener" className="text-sky underline">receipt</a></>}</p>
              {d.message && <p className="mt-2 italic text-chalk/70">“{d.message}”</p>}
              {d.status !== "SUBMITTED" && <p className="mt-2 text-xs text-chalk/50"><Pill color={d.status === "VERIFIED" ? "#86C23A" : "#ff5a4e"}>{d.status.toLowerCase()}</Pill> {d.verifiedBy?.name}{d.adminNote && ` — ${d.adminNote}`}</p>}
              {d.status === "SUBMITTED" && (
                <form action={verifyDonation.bind(null, d.id)} className="mt-3 flex flex-col gap-2 sm:flex-row">
                  <label htmlFor={`n-${d.id}`} className="sr-only">Note</label>
                  <input id={`n-${d.id}`} name="note" placeholder="Note (required to reject)" maxLength={500} className="field !py-2 text-sm sm:flex-1" />
                  <PendingButton name="decision" value="verify" className={btnGreen}>Verify</PendingButton>
                  <ConfirmButton name="decision" value="reject" className={btnDanger} message="Reject this contribution?">Reject</ConfirmButton>
                </form>
              )}
            </li>
          ))}
        </ul>
      ) : <Empty>No contributions in this list. {campaigns.length === 0 && <Link href="/admin/content/campaigns/new" className="text-sky underline">Create a campaign</Link>}</Empty>}
    </>
  );
}
