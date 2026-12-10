import Link from "next/link";
import { AlertTriangle } from "lucide-react";
import { requirePermission } from "@/server/auth";
import { db } from "@/server/db";
import { can, ROLE_LABELS } from "@/lib/permissions";
import { birr, formatDate, formatTime } from "@/lib/site";
import { STATUS_LABEL } from "@/server/membership";
import { AdminHeader, Empty, Panel, Stat } from "@/components/admin/ui";

export const metadata = { title: "Overview" };

export default async function Overview({ searchParams }: { searchParams: Promise<{ denied?: string }> }) {
  const user = await requirePermission("dashboard.view");
  const sp = await searchParams;
  const c = (p: Parameters<typeof can>[1]) => can(user.role, p);
  const now = new Date();
  const soon = new Date(now.getTime() + 30 * 864e5);

  const [settings, members, pendingPayments, pendingDonations, newInquiries, newMessages, upcoming, recentMembers, sampleLevels, players, raised, expiring] = await Promise.all([
    db.siteSettings.findUnique({ where: { id: 1 }, select: { supporterCount: true, supporterCountConfirmed: true } }),
    c("members.view") ? db.membership.groupBy({ by: ["status"], _count: true }) : Promise.resolve([]),
    c("payments.verify") ? db.membershipPayment.count({ where: { status: "SUBMITTED" } }) : Promise.resolve(0),
    c("donations.verify") ? db.donation.count({ where: { status: "SUBMITTED" } }) : Promise.resolve(0),
    c("inquiries.manage") ? db.sponsorshipInquiry.count({ where: { status: "NEW" } }) : Promise.resolve(0),
    c("messages.manage") ? db.contactMessage.count({ where: { status: "NEW" } }) : Promise.resolve(0),
    db.match.findMany({ where: { kickoff: { gte: now }, status: { in: ["SCHEDULED", "LIVE"] } }, orderBy: { kickoff: "asc" }, take: 5, include: { team: { select: { name: true } }, venue: { select: { name: true } } } }),
    c("members.view") ? db.membership.findMany({ orderBy: { createdAt: "desc" }, take: 6, include: { level: { select: { name: true } } } }) : Promise.resolve([]),
    c("levels.manage") ? db.membershipLevel.count({ where: { isSample: true, active: true } }) : Promise.resolve(0),
    db.player.count({ where: { archivedAt: null } }),
    c("donations.verify") ? db.donation.aggregate({ where: { status: "VERIFIED" }, _sum: { amount: true } }) : Promise.resolve(null),
    c("members.view") ? db.membership.count({ where: { status: "ACTIVE", expiresAt: { lte: soon } } }) : Promise.resolve(0),
  ]);

  const byStatus = Object.fromEntries(members.map((m) => [m.status, m._count])) as Record<string, number>;
  const totalMembers = Object.values(byStatus).reduce((a, b) => a + b, 0);
  const pendingReview = (byStatus.PAYMENT_SUBMITTED ?? 0) + (byStatus.UNDER_REVIEW ?? 0) + (byStatus.RENEWAL_PENDING ?? 0);

  const warnings: { text: string; href?: string }[] = [];
  if (c("settings.manage") && settings?.supporterCount && !settings.supporterCountConfirmed) warnings.push({ text: `The public supporter figure (${settings.supporterCount.toLocaleString("en-US")}+) is not confirmed yet. Confirm or change it in settings.`, href: "/admin/settings" });
  if (sampleLevels) warnings.push({ text: `${sampleLevels} membership level(s) still use sample fees and benefits. Confirm them before launch.`, href: "/admin/content/levels" });
  if (c("players.manage") && players === 0) warnings.push({ text: "No player profiles yet. Add players only with confirmed details and parental consent for youth players.", href: "/admin/content/players/new" });

  return (
    <>
      <AdminHeader title={`Selam, ${user.name.split(" ")[0]}`} sub={`${ROLE_LABELS[user.role]} · ${formatDate(now)}`} />
      {sp.denied && <p role="alert" className="mb-6 rounded-md border border-danger/40 bg-danger/10 px-4 py-3 text-sm">Your role doesn&apos;t have access to that area.</p>}

      {warnings.length > 0 && (
        <ul className="mb-8 space-y-2">
          {warnings.map((w) => (
            <li key={w.text} className="flex items-start gap-3 rounded-md border border-yellow/30 bg-yellow/5 px-4 py-3 text-sm">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-yellow" aria-hidden />
              <span className="flex-1">{w.text}</span>
              {w.href && <Link href={w.href} className="shrink-0 text-yellow underline">Fix</Link>}
            </li>
          ))}
        </ul>
      )}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {c("members.view") && <Stat label="Active members" value={byStatus.ACTIVE ?? 0} href="/admin/members?status=ACTIVE" tone="green" />}
        {c("members.view") && <Stat label="Awaiting review" value={pendingReview} href="/admin/members?status=PAYMENT_SUBMITTED" tone={pendingReview ? "yellow" : undefined} />}
        {c("payments.verify") && <Stat label="Payments to verify" value={pendingPayments} href="/admin/payments" tone={pendingPayments ? "yellow" : undefined} />}
        {c("donations.verify") && <Stat label="Contributions to verify" value={pendingDonations} href="/admin/donations" tone={pendingDonations ? "yellow" : undefined} />}
        {c("inquiries.manage") && <Stat label="New sponsor inquiries" value={newInquiries} href="/admin/inquiries" tone={newInquiries ? "sky" : undefined} />}
        {c("messages.manage") && <Stat label="New messages" value={newMessages} href="/admin/messages" tone={newMessages ? "sky" : undefined} />}
        {c("members.view") && <Stat label="Expiring in 30 days" value={expiring} href="/admin/members?status=ACTIVE&expiring=1" />}
        {c("donations.verify") && <Stat label="Verified contributions" value={birr(raised?._sum.amount ?? 0)} href="/admin/donations?status=VERIFIED" />}
        {c("players.manage") && <Stat label="Player profiles" value={players} href="/admin/content/players" />}
        {c("members.view") && <Stat label="All applications" value={totalMembers} href="/admin/members" />}
      </div>

      <div className="mt-8 grid gap-6 xl:grid-cols-2">
        <Panel title="Upcoming fixtures" actions={c("matches.manage") && <Link href="/admin/content/matches/new" className="text-xs text-sky underline">Add match</Link>}>
          {upcoming.length ? (
            <ul className="divide-y divide-white/5 text-sm">
              {upcoming.map((m) => (
                <li key={m.id} className="flex items-center justify-between gap-4 py-3">
                  <div>
                    <p className="font-medium">{m.team.name} v {m.opponent}</p>
                    <p className="text-xs text-chalk/50">{m.venue?.name ?? "Venue TBC"}</p>
                  </div>
                  <p className="text-right font-mono text-xs text-chalk/70">{formatDate(m.kickoff)}<br />{formatTime(m.kickoff)}</p>
                </li>
              ))}
            </ul>
          ) : <Empty>No fixtures scheduled. Add confirmed fixtures so they appear on the website.</Empty>}
        </Panel>
        {c("members.view") && (
          <Panel title="Latest membership applications" actions={<Link href="/admin/members" className="text-xs text-sky underline">All members</Link>}>
            {recentMembers.length ? (
              <ul className="divide-y divide-white/5 text-sm">
                {recentMembers.map((m) => (
                  <li key={m.id}>
                    <Link href={`/admin/members/${m.id}`} className="flex items-center justify-between gap-4 py-3 hover:text-yellow">
                      <span>
                        <span className="font-medium">{m.fullName}</span>
                        <span className="block text-xs text-chalk/50">{m.level.name} · {formatDate(m.createdAt)}</span>
                      </span>
                      <span className="font-mono text-[11px] uppercase text-chalk/60">{STATUS_LABEL[m.status]}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : <Empty>No applications yet. They appear here when fans register on the website.</Empty>}
          </Panel>
        )}
      </div>
    </>
  );
}
