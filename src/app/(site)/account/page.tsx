import { PaymentAccounts } from "@/components/sections/PaymentAccounts";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Download, LogOut } from "lucide-react";
import { requireMember } from "@/server/auth";
import { memberForUser, STATUS_LABEL } from "@/server/membership";
import { db, safe } from "@/server/db";
import { getNews, getSettings } from "@/server/queries";
import { logout, requestRenewal } from "@/server/actions/account";
import { isStaffRole } from "@/lib/permissions";
import { Container, Badge, EmptyState } from "@/components/ui/primitives";
import { birr, formatDate } from "@/lib/site";
import { PaymentForm, ProfileForm } from "./forms";
import { getT } from "@/i18n/server";
import { pick } from "@/i18n";

export const metadata: Metadata = { title: "My membership", robots: { index: false } };
export const dynamic = "force-dynamic";

const STATUS_COLOR: Record<string, string> = {
  ACTIVE: "#86C23A",
  PENDING_PAYMENT: "#FCEE2E",
  PAYMENT_SUBMITTED: "#1CB6DE",
  UNDER_REVIEW: "#1CB6DE",
  RENEWAL_PENDING: "#FCEE2E",
  REJECTED: "#FF5A4E",
  SUSPENDED: "#FF5A4E",
  EXPIRED: "#8B958E",
  DRAFT: "#8B958E",
};

export default async function AccountPage({ searchParams }: { searchParams: Promise<{ welcome?: string }> }) {
  const user = await requireMember();
  const { t, lang } = await getT();
  const fd = (d: Date) => formatDate(d, undefined, lang);
  if (isStaffRole(user.role)) {
    const m = await safe(() => db.membership.findUnique({ where: { userId: user.id }, select: { id: true } }), null);
    if (!m) redirect("/admin");
  }
  const [{ welcome }, m, s, news, notes] = await Promise.all([
    searchParams,
    memberForUser(user.id),
    getSettings(),
    getNews({ take: 3 }),
    safe(() => db.notification.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 8 }), []),
  ]);
  if (!m) {
    return (
      <section className="bg-ink pb-24 pt-36 text-chalk"><Container><EmptyState title={t("No membership on this account")} action={<Link className="link-underline" href="/membership/register">{t("Register")}</Link>} /></Container></section>
    );
  }
  const hasCard = !!m.memberNumber && ["ACTIVE", "RENEWAL_PENDING", "EXPIRED", "SUSPENDED"].includes(m.status);
  const paymentDue = ["PENDING_PAYMENT", "REJECTED", "RENEWAL_PENDING"].includes(m.status) && !m.payments.some((p) => p.status === "SUBMITTED");
  const verified = m.payments.filter((p) => p.status === "VERIFIED").reduce((a, p) => a + p.amount, 0);

  return (
    <>
      <section className="grain relative overflow-hidden bg-ink pb-12 pt-32 text-chalk sm:pt-40">
        <Container className="relative z-[2] flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <p className="eyebrow text-chalk/60">{welcome ? t("Welcome to the club") : t("Member portal")}</p>
            <h1 className="display mt-3 text-[length:var(--text-display-md)]">{m.fullName}</h1>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <Badge color={STATUS_COLOR[m.status]}>{t(STATUS_LABEL[m.status])}</Badge>
              <Badge color={m.level.color}>{t(m.level.name)}</Badge>
              {m.memberNumber && <span className="font-mono text-sm text-chalk/60">{m.memberNumber}</span>}
            </div>
          </div>
          <form action={logout}><button className="inline-flex items-center gap-2 text-sm text-chalk/70 hover:text-chalk"><LogOut className="h-4 w-4" aria-hidden /> {t("Sign out")}</button></form>
        </Container>
      </section>

      <section className="bg-ink pb-24 text-chalk">
        <Container className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            {m.status === "REJECTED" && m.correctionNote && (
              <div className="rounded-[var(--radius-card)] border border-danger/40 bg-danger/10 p-5 text-sm"><strong>{t("Correction requested:")}</strong> {m.correctionNote}</div>
            )}
            {hasCard ? (
              <div className="rounded-[var(--radius-card)] border border-white/10 bg-ink-2 p-5 sm:p-6">
                <div className="flex items-center justify-between gap-4">
                  <h2 className="display text-3xl">{t("Digital member ID")}</h2>
                  <a href="/api/account/card?download=1" className="inline-flex items-center gap-2 rounded-full bg-yellow px-4 py-2 text-xs font-semibold uppercase tracking-[0.08em] text-ink hover:bg-chalk"><Download className="h-4 w-4" aria-hidden /> {t("Download")}</a>
                </div>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/api/account/card" alt={t("Membership card for {name}, number {number}", { name: m.fullName, number: m.memberNumber ?? "" })} className="mt-5 w-full rounded-[18px] shadow-[0_30px_80px_-20px_rgba(28,182,222,0.35)]" />
                <p className="mt-4 text-xs text-chalk/50">{m.showNameOnVerify ? t("Show this card at club events. The QR code opens a public verification page that shows only your member number, level, name and status.") : t("Show this card at club events. The QR code opens a public verification page that shows only your member number, level and status.")}</p>
              </div>
            ) : (
              <div className="rounded-[var(--radius-card)] border border-dashed border-white/15 p-6">
                <h2 className="display text-3xl">{t("Your member ID")}</h2>
                <p className="mt-2 text-sm text-chalk/65">{t("Your digital ID is issued as soon as membership staff verify your payment and approve your membership.")}</p>
                <ol className="mt-5 grid gap-2 text-center text-xs sm:grid-cols-3">
                  {["Registered", "Payment submitted", "Approved"].map((step, i) => {
                    const done = i === 0 || (i === 1 && ["PAYMENT_SUBMITTED", "UNDER_REVIEW"].includes(m.status));
                    return <li key={step} className={`rounded-full border px-2 py-2 ${done ? "border-green text-green" : "border-white/15 text-chalk/50"}`}>{t(step)}</li>;
                  })}
                </ol>
              </div>
            )}

            {paymentDue && (
              <div className="rounded-[var(--radius-card)] border border-yellow/40 bg-yellow/[0.06] p-6">
                <h2 className="display text-3xl">{m.status === "RENEWAL_PENDING" ? t("Renewal contribution") : t("Pay your contribution")}</h2>
                <p className="display mt-2 text-5xl text-yellow">{birr(m.level.fee)}</p>
                <div className="mt-6">
                  <PaymentAccounts stacked tone="dark" amount={birr(m.level.fee)} cbe={s?.cbeAccount} telebirr={s?.telebirrNumber} note={pick(lang, s?.paymentInstructions ?? "", s?.paymentInstructionsAm)} />
                </div>
                <div className="mt-8"><PaymentForm fee={m.level.fee} /></div>
              </div>
            )}

            <div className="rounded-[var(--radius-card)] border border-white/10 p-6">
              <div className="flex items-baseline justify-between">
                <h2 className="display text-3xl">{t("Contribution history")}</h2>
                <p className="font-mono text-xs text-chalk/60">{t("{amount} verified", { amount: birr(verified) })}</p>
              </div>
              {m.payments.length ? (
                <ul className="mt-4 divide-y divide-white/10">
                  {m.payments.map((p) => (
                    <li key={p.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
                      <span>{fd(p.createdAt)} · {p.purpose === "RENEWAL" ? t("Renewal") : t("Membership")} · {p.method}</span>
                      <span className="flex items-center gap-3"><span className="font-mono">{birr(p.amount)}</span><Badge color={p.status === "VERIFIED" ? "#86C23A" : p.status === "REJECTED" ? "#FF5A4E" : "#1CB6DE"}>{p.status === "SUBMITTED" ? t("Awaiting verification") : p.status === "VERIFIED" ? t("Verified") : p.status === "REJECTED" ? t("Rejected") : t("Pending")}</Badge></span>
                      {p.status === "REJECTED" && p.adminNote && <span className="w-full text-xs text-danger">{p.adminNote}</span>}
                    </li>
                  ))}
                </ul>
              ) : <p className="mt-3 text-sm text-chalk/60">{t("No payments submitted yet.")}</p>}
            </div>
          </div>

          <aside className="space-y-6 lg:col-span-5">
            <div className="rounded-[var(--radius-card)] border border-white/10 p-6">
              <h2 className="display text-3xl">{t("Membership")}</h2>
              <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
                <div><dt className="eyebrow text-chalk/50">{t("Level")}</dt><dd className="mt-1">{t(m.level.name)}</dd></div>
                <div><dt className="eyebrow text-chalk/50">{t("Status")}</dt><dd className="mt-1">{t(STATUS_LABEL[m.status])}</dd></div>
                <div><dt className="eyebrow text-chalk/50">{t("Registered")}</dt><dd className="mt-1">{fd(m.createdAt)}</dd></div>
                <div><dt className="eyebrow text-chalk/50">{t("Expires")}</dt><dd className="mt-1">{m.expiresAt ? fd(m.expiresAt) : "—"}</dd></div>
              </dl>
              {["ACTIVE", "EXPIRED"].includes(m.status) && (
                <form action={requestRenewal} className="mt-6">
                  <button className="rounded-full border border-white/25 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.08em] hover:border-yellow hover:text-yellow">{t("Request renewal")}</button>
                </form>
              )}
            </div>
            <div className="rounded-[var(--radius-card)] border border-white/10 p-6">
              <h2 className="display text-3xl">{t("Profile")}</h2>
              <p className="mt-1 text-xs text-chalk/50">{t("Name and email changes go through membership staff.")}</p>
              <div className="mt-5"><ProfileForm m={{ phone: m.phone, city: m.city, address: m.address ?? "", emergencyContact: m.emergencyContact ?? "", showName: m.showNameOnVerify }} /></div>
            </div>
            {notes.length > 0 && (
              <div className="rounded-[var(--radius-card)] border border-white/10 p-6">
                <h2 className="display text-3xl">{t("Messages from the club")}</h2>
                <ul className="mt-4 space-y-3 text-sm">{notes.map((n) => <li key={n.id}><p className="font-semibold">{n.title}</p>{n.body && <p className="text-chalk/65">{n.body}</p>}<p className="text-xs text-chalk/40">{fd(n.createdAt)}</p></li>)}</ul>
              </div>
            )}
            {news.length > 0 && (
              <div className="rounded-[var(--radius-card)] border border-white/10 p-6">
                <h2 className="display text-3xl">{t("Club updates")}</h2>
                <ul className="mt-4 space-y-3">{news.map((a) => <li key={a.slug}><Link href={`/news/${a.slug}`} className="link-underline">{a.title}</Link></li>)}</ul>
              </div>
            )}
          </aside>
        </Container>
      </section>
    </>
  );
}
