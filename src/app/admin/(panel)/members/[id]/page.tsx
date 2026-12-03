import Link from "next/link";
import { notFound } from "next/navigation";
import { requirePermission } from "@/server/auth";
import { db } from "@/server/db";
import { can } from "@/lib/permissions";
import { birr, formatDate } from "@/lib/site";
import { STATUS_LABEL, TRANSITIONS } from "@/server/membership";
import { publicUrl } from "@/server/storage";
import { STATUS_COLOR } from "@/admin/members";
import { changeMembershipLevel, membershipAction, reissueCard, resetMemberPassword, setExpiry, verifyPayment } from "@/server/actions/admin";
import { AdminHeader, Empty, Flash, Panel, Pill, btnDanger, btnGhost, btnGreen, btnPrimary } from "@/components/admin/ui";
import { ConfirmButton, PendingButton } from "@/components/admin/ConfirmButton";

export const metadata = { title: "Member" };

const dt = (d: Date) => d.toLocaleString("en-GB", { timeZone: "Africa/Addis_Ababa", dateStyle: "medium", timeStyle: "short" });

export default async function MemberDetail({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ msg?: string }> }) {
  const user = await requirePermission("members.view");
  const { id } = await params;
  const sp = await searchParams;
  const m = await db.membership.findUnique({
    where: { id },
    include: {
      user: { select: { email: true, lastLoginAt: true } },
      level: true,
      payments: { orderBy: { createdAt: "desc" }, include: { verifiedBy: { select: { name: true } } } },
      verifications: { orderBy: { createdAt: "desc" }, take: 40 },
      cards: { orderBy: { issuedAt: "desc" } },
    },
  });
  if (!m) notFound();
  const manage = can(user.role, "members.manage");
  const verify = can(user.role, "payments.verify");
  const levels = manage ? await db.membershipLevel.findMany({ orderBy: { order: "asc" }, select: { id: true, name: true, fee: true } }) : [];
  const actorIds = [...new Set(m.verifications.map((v) => v.actorId).filter(Boolean))] as string[];
  const actors = Object.fromEntries((await db.user.findMany({ where: { id: { in: actorIds } }, select: { id: true, name: true } })).map((a) => [a.id, a.name]));
  const allowed = TRANSITIONS[m.status];
  const act = membershipAction.bind(null, m.id);

  const details: [string, React.ReactNode][] = [
    ["Email", m.user.email],
    ["Phone", m.phone],
    ["City", m.city],
    ["Address", m.address ?? "—"],
    ["Gender", m.gender ?? "—"],
    ["Date of birth", m.dateOfBirth ? formatDate(m.dateOfBirth) : "—"],
    ["Emergency contact", m.emergencyContact ?? "—"],
    ["Notes from member", m.notes ?? "—"],
    ["Applied", dt(m.createdAt)],
    ["Approved", m.approvedAt ? dt(m.approvedAt) : "—"],
    ["Expires", m.expiresAt ? formatDate(m.expiresAt) : "—"],
    ["Last sign-in", m.user.lastLoginAt ? dt(m.user.lastLoginAt) : "Never"],
    ["Show name on verification page", m.showNameOnVerify ? "Yes" : "No"],
  ];

  return (
    <>
      <AdminHeader
        title={m.fullName}
        back={{ href: "/admin/members", label: "Members" }}
        sub={
          <span className="flex flex-wrap items-center gap-2">
            <Pill color={STATUS_COLOR[m.status]}>{STATUS_LABEL[m.status]}</Pill>
            <span>{m.level.name} · {birr(m.level.fee)}</span>
            {m.memberNumber && <span className="font-mono">{m.memberNumber}</span>}
          </span>
        }
        actions={m.verifyToken && m.status === "ACTIVE" && <Link href={`/verify/${m.verifyToken}`} target="_blank" className={btnGhost}>Open verification page</Link>}
      />
      <Flash msg={sp.msg} />
      {m.correctionNote && <p className="mb-6 rounded-md border border-yellow/30 bg-yellow/5 px-4 py-3 text-sm">Note sent to member: {m.correctionNote}</p>}

      <div className="grid gap-6 xl:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          <Panel title="Payments">
            {m.payments.length ? (
              <ul className="space-y-4">
                {m.payments.map((p) => (
                  <li key={p.id} className="rounded-md border border-white/10 p-4 text-sm">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-medium">{birr(p.amount)} · {p.method} <span className="text-chalk/50">({p.purpose === "RENEWAL" ? "renewal" : "new membership"})</span></p>
                      <Pill color={p.status === "VERIFIED" ? "#86C23A" : p.status === "REJECTED" ? "#ff5a4e" : "#1CB6DE"}>{p.status.toLowerCase()}</Pill>
                    </div>
                    <p className="mt-1 text-chalk/60">Reference <span className="font-mono text-chalk">{p.reference}</span> · submitted {dt(p.createdAt)}</p>
                    {p.receiptKey && <a href={publicUrl(p.receiptKey)} target="_blank" rel="noopener" className="mt-1 inline-block text-sky underline">View receipt</a>}
                    {p.verifiedBy && <p className="mt-1 text-xs text-chalk/50">{p.status === "VERIFIED" ? "Verified" : "Reviewed"} by {p.verifiedBy.name}{p.verifiedAt && ` · ${dt(p.verifiedAt)}`}{p.adminNote && ` — ${p.adminNote}`}</p>}
                    {verify && p.status === "SUBMITTED" && (
                      <form action={verifyPayment.bind(null, p.id)} className="mt-3 flex flex-col gap-2 sm:flex-row">
                        <label htmlFor={`note-${p.id}`} className="sr-only">Note</label>
                        <input id={`note-${p.id}`} name="note" placeholder="Note (required to reject)" className="field !py-2 text-sm sm:flex-1" maxLength={500} />
                        <PendingButton name="decision" value="verify" className={btnGreen}>Verify payment</PendingButton>
                        <ConfirmButton name="decision" value="reject" className={btnDanger} message="Reject this payment? The member will be asked to resubmit.">Reject</ConfirmButton>
                      </form>
                    )}
                  </li>
                ))}
              </ul>
            ) : <Empty>No payment submitted yet. The member submits payment details from their account.</Empty>}
          </Panel>

          {manage && allowed.length > 0 && (
            <Panel title="Decision">
              <form action={act} className="space-y-3">
                <label htmlFor="decision-note" className="text-sm">Note or reason <span className="text-chalk/50">(shown to the member for rejections and corrections)</span></label>
                <textarea id="decision-note" name="note" rows={3} maxLength={1000} className="field text-sm" />
                <div className="flex flex-wrap gap-2">
                  {allowed.includes("ACTIVE") && m.status !== "SUSPENDED" && <PendingButton name="action" value="approve" className={btnGreen}>Approve & issue ID</PendingButton>}
                  {allowed.includes("UNDER_REVIEW") && <PendingButton name="action" value="review" className={btnGhost}>Mark under review</PendingButton>}
                  {allowed.includes("PENDING_PAYMENT") && <PendingButton name="action" value="correction" className={btnGhost}>Request correction</PendingButton>}
                  {allowed.includes("REJECTED") && <ConfirmButton name="action" value="reject" className={btnDanger} message="Reject this application?">Reject</ConfirmButton>}
                  {allowed.includes("SUSPENDED") && <ConfirmButton name="action" value="suspend" className={btnDanger} message="Suspend this membership? Their QR code will show as not valid.">Suspend</ConfirmButton>}
                  {m.status === "SUSPENDED" && allowed.includes("ACTIVE") && <PendingButton name="action" value="reactivate" className={btnGreen}>Reactivate</PendingButton>}
                  {allowed.includes("EXPIRED") && <ConfirmButton name="action" value="expire" className={btnGhost} message="Mark this membership as expired now?">Mark expired</ConfirmButton>}
                </div>
                <p className="text-xs text-chalk/45">Approval needs a verified payment. It assigns the member number, sets the expiry from the level duration and creates the digital ID.</p>
              </form>
            </Panel>
          )}

          <Panel title="Status history">
            {m.verifications.length ? (
              <ol className="space-y-3 text-sm">
                {m.verifications.map((v) => (
                  <li key={v.id} className="border-l-2 border-white/10 pl-4">
                    <p>{STATUS_LABEL[v.fromStatus]} → <strong>{STATUS_LABEL[v.toStatus]}</strong></p>
                    <p className="text-xs text-chalk/50">{dt(v.createdAt)}{v.actorId && ` · ${actors[v.actorId] ?? "staff"}`}{v.note && ` — ${v.note}`}</p>
                  </li>
                ))}
              </ol>
            ) : <Empty>No status changes yet.</Empty>}
          </Panel>
        </div>

        <div className="space-y-6">
          <Panel title="Member details">
            {m.photoKey && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={publicUrl(m.photoKey)} alt={`Photo of ${m.fullName}`} className="mb-4 h-28 w-28 rounded object-cover" />
            )}
            <dl className="space-y-2 text-sm">
              {details.map(([k, v]) => (
                <div key={k} className="grid gap-0.5 sm:grid-cols-[130px_1fr] sm:gap-2">
                  <dt className="text-chalk/50">{k}</dt>
                  <dd className="break-words">{v}</dd>
                </div>
              ))}
            </dl>
          </Panel>

          {m.cards.length > 0 && (
            <Panel title="Digital ID">
              <ul className="space-y-1 text-sm">
                {m.cards.map((c) => (
                  <li key={c.id} className="flex justify-between gap-2">
                    <span>Issued {formatDate(c.issuedAt)}</span>
                    <span className={c.revokedAt ? "text-danger" : "text-green"}>{c.revokedAt ? "revoked" : "current"}</span>
                  </li>
                ))}
              </ul>
              {manage && (
                <form action={reissueCard.bind(null, m.id)} className="mt-4">
                  <ConfirmButton className={btnGhost} message="Reissue the ID? The current QR code will stop working immediately.">Reissue ID (new QR)</ConfirmButton>
                </form>
              )}
            </Panel>
          )}

          {manage && (
            <Panel title="Adjust">
              <form action={changeMembershipLevel.bind(null, m.id)} className="flex items-end gap-2">
                <div className="flex-1">
                  <label htmlFor="levelId" className="eyebrow mb-1 block text-chalk/50">Level</label>
                  <select id="levelId" name="levelId" defaultValue={m.levelId} className="field !py-2 text-sm">
                    {levels.map((l) => <option key={l.id} value={l.id}>{l.name} · {birr(l.fee)}</option>)}
                  </select>
                </div>
                <PendingButton className={btnGhost}>Change</PendingButton>
              </form>
              <form action={setExpiry.bind(null, m.id)} className="mt-4 flex items-end gap-2">
                <div className="flex-1">
                  <label htmlFor="expiresAt" className="eyebrow mb-1 block text-chalk/50">Expiry date</label>
                  <input id="expiresAt" name="expiresAt" type="date" defaultValue={m.expiresAt ? new Date(m.expiresAt.getTime() + 3 * 3600_000).toISOString().slice(0, 10) : ""} className="field !py-2 text-sm" />
                </div>
                <PendingButton className={btnGhost}>Set</PendingButton>
              </form>
              <form action={resetMemberPassword.bind(null, m.id)} className="mt-4 flex items-end gap-2">
                <div className="flex-1">
                  <label htmlFor="password" className="eyebrow mb-1 block text-chalk/50">Temporary password</label>
                  <input id="password" name="password" type="password" minLength={10} autoComplete="new-password" className="field !py-2 text-sm" />
                </div>
                <ConfirmButton className={btnPrimary} message="Set this temporary password? The member will be signed out everywhere.">Set</ConfirmButton>
              </form>
            </Panel>
          )}
        </div>
      </div>
    </>
  );
}
