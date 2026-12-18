import Link from "next/link";
import Image from "next/image";
import { AlertTriangle, ArrowRight, BadgeCheck, CalendarDays, CalendarPlus, CheckCircle2, Clock, HeartHandshake, Images, Inbox, Handshake, Newspaper, Settings, Shirt, Users, Wallet } from "lucide-react";
import { requirePermission } from "@/server/auth";
import { db } from "@/server/db";
import { can, ROLE_LABELS } from "@/lib/permissions";
import { birr, formatDate, formatTime } from "@/lib/site";
import { STATUS_LABEL } from "@/server/membership";
import { Empty, Panel, Stat } from "@/components/admin/ui";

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
  const pendingReview = (byStatus.PAYMENT_SUBMITTED ?? 0) + (byStatus.UNDER_REVIEW ?? 0) + (byStatus.RENEWAL_PENDING ?? 0);

  const warnings: { text: string; href?: string }[] = [];
  if (c("settings.manage") && settings?.supporterCount && !settings.supporterCountConfirmed) warnings.push({ text: `The public supporter figure (${settings.supporterCount.toLocaleString("en-US")}+) is not confirmed yet. Confirm or change it in settings.`, href: "/admin/settings" });
  if (sampleLevels) warnings.push({ text: `${sampleLevels} membership level(s) still use sample fees and benefits. Confirm them before launch.`, href: "/admin/content/levels" });
  if (c("players.manage") && players === 0) warnings.push({ text: "No player profiles yet. Add players only with confirmed details and parental consent for youth players.", href: "/admin/content/players/new" });

  const hour = Number(new Intl.DateTimeFormat("en-GB", { hour: "numeric", hourCycle: "h23", timeZone: "Africa/Addis_Ababa" }).format(now));
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const waiting = pendingPayments + pendingDonations + newInquiries + newMessages + pendingReview;

  const actions = [
    c("news.manage") && { href: "/admin/content/news/new", label: "Write news", icon: Newspaper },
    c("matches.manage") && { href: "/admin/content/matches/new", label: "Add fixture", icon: CalendarPlus },
    c("players.manage") && { href: "/admin/content/players/new", label: "Add player", icon: Shirt },
    c("media.manage") && { href: "/admin/content/media/new", label: "Upload photos", icon: Images },
    c("payments.verify") && { href: "/admin/payments", label: "Verify payments", icon: BadgeCheck },
    c("settings.manage") && { href: "/admin/settings", label: "Site settings", icon: Settings },
  ].filter(Boolean) as { href: string; label: string; icon: typeof Newspaper }[];

  return (
    <>
      {sp.denied && <p role="alert" className="mb-6 rounded-xl border border-danger/40 bg-danger/10 px-4 py-3 text-sm">Your role doesn&apos;t have access to that area.</p>}

      {/* Welcome banner */}
      <section className="relative mb-8 overflow-hidden rounded-3xl border border-white/[0.08]">
        <Image src="/images/main-team-walkout.webp" alt="" fill priority sizes="(min-width:1024px) 70vw, 100vw" className="object-cover object-[center_35%] opacity-45" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#070a08] via-[#070a08]/85 to-[#070a08]/30" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#070a08]/80 to-transparent" />
        <div className="tibeb-border absolute inset-x-0 bottom-0 h-[10px] opacity-70" aria-hidden />
        <div className="relative px-6 py-9 sm:px-10 sm:py-12">
          <p className="flex items-center gap-2 font-mono text-[0.68rem] uppercase tracking-[0.22em] text-yellow/85">
            <span className="h-1.5 w-1.5 rotate-45 bg-yellow" aria-hidden />
            Shiromeda Tibeb FC · Admin dashboard
          </p>
          <h1 className="display mt-4 text-[2.6rem] leading-[0.92] sm:text-6xl">
            {greeting},<br />
            <span className="text-yellow">{user.name.split(" ")[0]}</span>
          </h1>
          <p className="mt-4 max-w-lg text-sm text-chalk/70 sm:text-base">
            {waiting > 0 ? (
              <>You have <strong className="text-chalk">{waiting} item{waiting === 1 ? "" : "s"}</strong> waiting for you. Everything else is up to date.</>
            ) : (
              <>Nothing is waiting for you right now. Everything is up to date.</>
            )}
          </p>
          <p className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-chalk/50">
            <span className="flex items-center gap-1.5"><CalendarDays className="h-3.5 w-3.5" aria-hidden /> {formatDate(now)}</span>
            <span className="flex items-center gap-1.5"><Clock className="h-3.5 w-3.5" aria-hidden /> {formatTime(now)} Addis Ababa</span>
            <span>{ROLE_LABELS[user.role]}</span>
          </p>
        </div>
      </section>

      {/* Quick actions */}
      {actions.length > 0 && (
        <div className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
          {actions.map((a) => (
            <Link key={a.href} href={a.href} className="group flex items-center gap-3 rounded-2xl border border-white/[0.08] bg-white/[0.03] px-4 py-3.5 text-sm font-medium transition-all hover:-translate-y-0.5 hover:border-yellow/40 hover:bg-yellow/[0.06]">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white/[0.06] text-chalk/70 transition group-hover:bg-yellow group-hover:text-ink">
                <a.icon className="h-4 w-4" aria-hidden />
              </span>
              <span className="leading-tight">{a.label}</span>
            </Link>
          ))}
        </div>
      )}

      {/* Before launch */}
      {warnings.length > 0 && (
        <Panel title="Before launch" className="mb-8">
          <ul className="space-y-2">
            {warnings.map((w) => (
              <li key={w.text}>
                <Link href={w.href ?? "/admin"} className="group flex items-start gap-3 rounded-xl border border-yellow/20 bg-yellow/[0.04] px-4 py-3 text-sm transition hover:border-yellow/45">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-yellow" aria-hidden />
                  <span className="flex-1 text-chalk/85">{w.text}</span>
                  <span className="flex shrink-0 items-center gap-1 text-xs font-semibold text-yellow">Fix <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden /></span>
                </Link>
              </li>
            ))}
          </ul>
        </Panel>
      )}

      <h2 className="mb-4 font-mono text-[0.7rem] uppercase tracking-[0.18em] text-chalk/50">At a glance</h2>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {c("members.view") && <Stat label="Active members" value={byStatus.ACTIVE ?? 0} href="/admin/members?status=ACTIVE" tone="green" icon={Users} hint="Members" />}
        {c("members.view") && <Stat label="Awaiting review" value={pendingReview} href="/admin/members?status=PAYMENT_SUBMITTED" tone={pendingReview ? "yellow" : undefined} icon={Clock} hint="Review applications" />}
        {c("payments.verify") && <Stat label="Payments to verify" value={pendingPayments} href="/admin/payments" tone={pendingPayments ? "yellow" : undefined} icon={BadgeCheck} hint="Payment verification" />}
        {c("donations.verify") && <Stat label="Contributions to verify" value={pendingDonations} href="/admin/donations" tone={pendingDonations ? "yellow" : undefined} icon={HeartHandshake} hint="Donations" />}
        {c("inquiries.manage") && <Stat label="New sponsor inquiries" value={newInquiries} href="/admin/inquiries" tone={newInquiries ? "sky" : undefined} icon={Handshake} hint="Sponsorship inquiries" />}
        {c("messages.manage") && <Stat label="New messages" value={newMessages} href="/admin/messages" tone={newMessages ? "sky" : undefined} icon={Inbox} hint="Contact messages" />}
        {c("members.view") && <Stat label="Expiring in 30 days" value={expiring} href="/admin/members?status=ACTIVE&expiring=1" icon={CalendarDays} hint="Renewals coming up" />}
        {c("donations.verify") && <Stat label="Verified contributions" value={birr(raised?._sum.amount ?? 0)} href="/admin/donations?status=VERIFIED" icon={Wallet} hint="Total received" />}
      </div>

      <div className="mt-8 grid gap-6 xl:grid-cols-2">
        <Panel title="Upcoming fixtures" actions={c("matches.manage") && <Link href="/admin/content/matches/new" className="flex items-center gap-1 text-xs font-semibold text-sky hover:text-chalk">Add match <ArrowRight className="h-3.5 w-3.5" aria-hidden /></Link>}>
          {upcoming.length ? (
            <ul className="space-y-2 text-sm">
              {upcoming.map((m) => (
                <li key={m.id} className="flex items-center gap-4 rounded-xl border border-white/[0.06] bg-white/[0.02] px-4 py-3">
                  <span className="grid w-14 shrink-0 place-items-center rounded-lg bg-white/[0.05] py-1.5 text-center">
                    <span className="display text-xl leading-none">{new Intl.DateTimeFormat("en-GB", { day: "2-digit", timeZone: "Africa/Addis_Ababa" }).format(m.kickoff)}</span>
                    <span className="font-mono text-[9px] uppercase tracking-wider text-chalk/50">{new Intl.DateTimeFormat("en-GB", { month: "short", timeZone: "Africa/Addis_Ababa" }).format(m.kickoff)}</span>
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium">{m.team.name} v {m.opponent}</span>
                    <span className="block truncate text-xs text-chalk/50">{m.venue?.name ?? "Venue TBC"}</span>
                  </span>
                  <span className="font-mono text-xs text-chalk/60">{formatTime(m.kickoff)}</span>
                </li>
              ))}
            </ul>
          ) : <Empty>No fixtures scheduled. Add confirmed fixtures so they appear on the website.</Empty>}
        </Panel>
        {c("members.view") && (
          <Panel title="Latest membership applications" actions={<Link href="/admin/members" className="flex items-center gap-1 text-xs font-semibold text-sky hover:text-chalk">All members <ArrowRight className="h-3.5 w-3.5" aria-hidden /></Link>}>
            {recentMembers.length ? (
              <ul className="space-y-2 text-sm">
                {recentMembers.map((m) => (
                  <li key={m.id}>
                    <Link href={`/admin/members/${m.id}`} className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] px-4 py-3 transition hover:border-white/20">
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/[0.07] text-xs font-bold">{m.fullName.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()}</span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-medium">{m.fullName}</span>
                        <span className="block truncate text-xs text-chalk/50">{m.level.name} · {formatDate(m.createdAt)}</span>
                      </span>
                      <span className={m.status === "ACTIVE" ? "flex items-center gap-1 text-xs text-green" : "text-xs text-chalk/60"}>{m.status === "ACTIVE" && <CheckCircle2 className="h-3.5 w-3.5" aria-hidden />}{STATUS_LABEL[m.status]}</span>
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
