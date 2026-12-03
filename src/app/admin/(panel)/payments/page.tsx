import Link from "next/link";
import { requirePermission } from "@/server/auth";
import { db } from "@/server/db";
import { birr } from "@/lib/site";
import { publicUrl } from "@/server/storage";
import { verifyPayment } from "@/server/actions/admin";
import { AdminHeader, Empty, Flash, Pill, btnDanger, btnGhost, btnGreen } from "@/components/admin/ui";
import { ConfirmButton, PendingButton } from "@/components/admin/ConfirmButton";

export const metadata = { title: "Payment verification" };

const dt = (d: Date) => d.toLocaleString("en-GB", { timeZone: "Africa/Addis_Ababa", dateStyle: "medium", timeStyle: "short" });

export default async function Payments({ searchParams }: { searchParams: Promise<{ msg?: string; status?: string }> }) {
  await requirePermission("payments.verify");
  const sp = await searchParams;
  const status = sp.status === "VERIFIED" || sp.status === "REJECTED" ? sp.status : "SUBMITTED";
  const rows = await db.membershipPayment.findMany({
    where: { status },
    orderBy: { createdAt: status === "SUBMITTED" ? "asc" : "desc" },
    take: 100,
    include: { membership: { select: { id: true, fullName: true, level: { select: { name: true, fee: true } } } }, verifiedBy: { select: { name: true } } },
  });

  return (
    <>
      <AdminHeader title="Payment verification" sub="Check each reference against the club's bank or mobile-money statement before verifying." />
      <Flash msg={sp.msg} />
      <nav className="mb-6 flex gap-2" aria-label="Filter payments">
        {(["SUBMITTED", "VERIFIED", "REJECTED"] as const).map((s) => (
          <Link key={s} href={`/admin/payments?status=${s}`} aria-current={status === s ? "page" : undefined} className={status === s ? `${btnGhost} border-yellow text-yellow` : btnGhost}>
            {s === "SUBMITTED" ? "To verify" : s.toLowerCase()}
          </Link>
        ))}
      </nav>
      {rows.length ? (
        <ul className="space-y-3">
          {rows.map((p) => {
            const mismatch = p.amount !== p.membership.level.fee;
            return (
              <li key={p.id} className="rounded-md border border-white/10 bg-ink p-4 text-sm">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <Link href={`/admin/members/${p.membership.id}`} className="font-medium hover:text-yellow">{p.membership.fullName}</Link>
                    <p className="text-chalk/60">{p.membership.level.name} · {p.purpose === "RENEWAL" ? "renewal" : "new"} · {dt(p.createdAt)}</p>
                  </div>
                  <div className="text-right">
                    <p className="display text-2xl">{birr(p.amount)}</p>
                    {mismatch && <p className="text-xs text-yellow">Level fee is {birr(p.membership.level.fee)}</p>}
                  </div>
                </div>
                <p className="mt-2">{p.method} · ref <span className="font-mono">{p.reference}</span>{p.receiptKey && <> · <a href={publicUrl(p.receiptKey)} target="_blank" rel="noopener" className="text-sky underline">receipt</a></>}</p>
                {p.status !== "SUBMITTED" && <p className="mt-1 text-xs text-chalk/50"><Pill color={p.status === "VERIFIED" ? "#86C23A" : "#ff5a4e"}>{p.status.toLowerCase()}</Pill> {p.verifiedBy?.name}{p.adminNote && ` — ${p.adminNote}`}</p>}
                {p.status === "SUBMITTED" && (
                  <form action={verifyPayment.bind(null, p.id)} className="mt-3 flex flex-col gap-2 sm:flex-row">
                    <label htmlFor={`n-${p.id}`} className="sr-only">Note</label>
                    <input id={`n-${p.id}`} name="note" placeholder="Note (required to reject)" maxLength={500} className="field !py-2 text-sm sm:flex-1" />
                    <PendingButton name="decision" value="verify" className={btnGreen}>Verify</PendingButton>
                    <ConfirmButton name="decision" value="reject" className={btnDanger} message="Reject this payment?">Reject</ConfirmButton>
                  </form>
                )}
              </li>
            );
          })}
        </ul>
      ) : <Empty>{status === "SUBMITTED" ? "Nothing waiting. New payment submissions appear here." : "No payments in this list."}</Empty>}
    </>
  );
}
