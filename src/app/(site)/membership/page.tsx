import type { Metadata } from "next";
import Link from "next/link";
import { Check } from "lucide-react";
import { getLevels, getSettings } from "@/server/queries";
import { Container, Eyebrow, PageHero } from "@/components/ui/primitives";
import { Counter, FadeIn, RevealImage, SplitReveal } from "@/components/ui/motion";
import { ButtonLink } from "@/components/ui/Button";
import { birr } from "@/lib/site";
import { getT } from "@/i18n/server";

export const metadata: Metadata = {
  title: "Join the Community",
  description: "Become an official Shiromeda Tibeb FC member. Choose a membership level, support the club's development and receive your digital member ID.",
  alternates: { canonical: "/membership" },
};
export const revalidate = 300;

const STEPS = [
  ["Register", "Create your account and choose a membership level."],
  ["Contribute", "Pay the contribution to the club's official account and keep the reference."],
  ["Submit proof", "Enter the reference and upload the receipt in your member portal."],
  ["Verification", "Membership staff check the payment and approve your membership."],
  ["Get your ID", "Your digital member ID with a QR code appears in your portal."],
];

export default async function MembershipPage() {
  const [levels, s, { t }] = await Promise.all([getLevels(), getSettings(), getT()]);
  return (
    <>
      <PageHero eyebrow={t("Membership")} title={t("Join the Shiromeda Tibeb FC community")} lead={t("You already cheer from the touchline. Make it official: become a member, carry the club's ID, and help fund the next generation of players.")}>
        <div className="mt-10 flex flex-wrap gap-3">
          <ButtonLink href="/membership/register" arrow>{t("Register now")}</ButtonLink>
          <ButtonLink href="/account/login" variant="outline" className="text-chalk">{t("Member sign-in")}</ButtonLink>
        </div>
      </PageHero>

      <section className="surface-light py-24 sm:py-32">
        <Container className="grid gap-14 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6">
            <Eyebrow index="01" className="mb-6">{t("Why membership matters")}</Eyebrow>
            <SplitReveal text={t("Support that the club can count on")} className="display text-[length:var(--text-display-md)]" />
            <FadeIn className="mt-8 space-y-4 text-lg text-weave/75">
              <p>{t("Member contributions are steady, predictable income. They pay for balls, kits, transport to away matches, tournament fees and coach education, the things that make the difference between talent and opportunity.")}</p>
              <p>{t("Members are also the club's voice: the people we recognise, invite and keep informed first.")}</p>
            </FadeIn>
            {s?.supporterCount ? (
              <p className="display mt-10 text-7xl text-sky-deep"><Counter to={s.supporterCount} suffix="+" /> <span className="text-3xl text-weave">{t("supporters already")}</span></p>
            ) : null}
          </div>
          <div className="lg:col-span-5 lg:col-start-8">
            <RevealImage src="/images/u7-flex.webp" alt={t("Two young Shiromeda Tibeb FC players flexing on the pitch")} sizes="(min-width:1024px) 40vw, 90vw" className="aspect-[4/3] rounded-[var(--radius-card)]" />
          </div>
        </Container>
      </section>

      <section className="bg-ink py-24 text-chalk sm:py-32" aria-labelledby="levels-title">
        <Container>
          <Eyebrow index="02" className="mb-6 text-chalk/70">{t("Membership levels")}</Eyebrow>
          <h2 id="levels-title" className="display text-[length:var(--text-display-md)]">{t("Choose your level")}</h2>
          <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {levels.map((l, i) => (
              <FadeIn as="li" key={l.id} delay={i * 0.06}>
                <div className="relative flex h-full flex-col overflow-hidden rounded-[var(--radius-card)] border border-white/10 bg-white/[0.03] p-7">
                  <span aria-hidden className="absolute inset-x-0 top-0 h-1.5" style={{ background: l.color }} />
                  <p className="display text-4xl">{t(l.name)}</p>
                  <p className="display mt-3 text-5xl" style={{ color: l.color }}>{birr(l.fee)}</p>
                  <p className="font-mono text-xs uppercase tracking-[0.1em] text-chalk/50">{l.durationMonths === 12 ? t("per year") : t("per {n} months", { n: l.durationMonths })}</p>
                  <p className="mt-5 text-sm text-chalk/70">{t(l.description)}</p>
                  <ul className="mt-5 space-y-2 text-sm text-chalk/80">
                    {l.benefits.map((b) => <li key={b} className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-green" aria-hidden />{t(b)}</li>)}
                  </ul>
                  {l.renewalNote && <p className="mt-4 text-xs text-chalk/50">{t(l.renewalNote)}</p>}
                  <Link href={`/membership/register?level=${l.slug}`} className="mt-auto inline-flex justify-center rounded-full border border-white/25 px-5 py-3 text-sm font-semibold uppercase tracking-[0.08em] transition-colors hover:border-yellow hover:bg-yellow hover:text-ink">
                    {t("Choose {level}", { level: t(l.name) })}
                  </Link>
                </div>
              </FadeIn>
            ))}
          </ul>
          {levels.some((l) => l.isSample) && <p className="mt-6 text-xs text-chalk/40">{t("Levels and contributions are being finalised by the club and may change before launch.")}</p>}
        </Container>
      </section>

      <section className="surface-light py-24 sm:py-32">
        <Container>
          <Eyebrow index="03" className="mb-6">{t("How it works")}</Eyebrow>
          <h2 className="display text-[length:var(--text-display-md)]">{t("From sign-up to member ID")}</h2>
          <ol className="mt-12 grid gap-px overflow-hidden rounded-[var(--radius-card)] border border-weave/10 bg-weave/10 md:grid-cols-5">
            {STEPS.map(([title, d], i) => (
              <FadeIn as="li" key={title} delay={i * 0.06} className="bg-chalk p-6">
                <span className="display text-6xl text-sky-deep">{i + 1}</span>
                <p className="display mt-3 text-2xl">{t(title)}</p>
                <p className="mt-2 text-sm text-weave/70">{t(d)}</p>
              </FadeIn>
            ))}
          </ol>
          <div className="mt-12 flex flex-wrap gap-3">
            <ButtonLink href="/membership/register" variant="dark" arrow>{t("Start registration")}</ButtonLink>
            <ButtonLink href="/verify" variant="outline">{t("Verify a member ID")}</ButtonLink>
          </div>
        </Container>
      </section>
    </>
  );
}
