import type { Metadata } from "next";
import Image from "next/image";
import { Check } from "lucide-react";
import { getPackages, getSettings, getSponsors, getTeams } from "@/server/queries";
import { Container, Eyebrow, PageHero } from "@/components/ui/primitives";
import { Counter, FadeIn, RevealImage, SplitReveal } from "@/components/ui/motion";
import { InquiryForm } from "@/components/sections/forms";
import { ButtonLink } from "@/components/ui/Button";
import { getT } from "@/i18n/server";

export const metadata: Metadata = {
  title: "Sponsorship & Partnership",
  description: "Partner with Shiromeda Tibeb FC: six teams, a 1,000+ supporter community and a youth academy in Addis Ababa. Sponsorship packages for businesses, institutions and individuals.",
  alternates: { canonical: "/sponsorship" },
};

export default async function SponsorshipPage({ searchParams }: { searchParams: Promise<{ package?: string }> }) {
  const [{ package: pkg }, s, packages, teams, sponsors] = await Promise.all([searchParams, getSettings(), getPackages(), getTeams(), getSponsors()]);
  const { t } = await getT();
  return (
    <>
      <PageHero eyebrow={t("Sponsorship & partnership")} title={t("Put your name on the pathway")} lead={t("A partnership with Shiromeda Tibeb FC reaches families, young players and a loyal supporter community, and it funds the coaching, kit and travel that turn talent into careers.")}>
        <div className="mt-10"><ButtonLink href="#inquiry" arrow>{t("Become a partner")}</ButtonLink></div>
      </PageHero>

      <section className="bg-ink pb-24 text-chalk">
        <Container>
          <dl className="grid gap-px sm:grid-cols-2 overflow-hidden rounded-[var(--radius-card)] border border-white/10 bg-white/10 lg:grid-cols-4">
            {[
              { k: "Founded", v: t(s?.foundedLabel ?? "2004 E.C.") },
              { k: "Teams", v: <Counter to={teams.length || 6} /> },
              { k: "Supporters", v: s?.supporterCount ? <Counter to={s.supporterCount} suffix="+" /> : t("Growing") },
              { k: "Main team competes in", v: t("Addis Ababa League") },
            ].map((x) => (
              <div key={x.k} className="bg-ink p-6 sm:p-8">
                <dt className="eyebrow text-chalk/55">{t(x.k)}</dt>
                <dd className="display mt-2 text-4xl text-yellow sm:text-5xl">{x.v}</dd>
              </div>
            ))}
          </dl>
        </Container>
      </section>

      <section className="surface-light py-24 sm:py-32">
        <Container className="grid gap-14 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6">
            <Eyebrow index="01" className="mb-6">{t("Why partner with us")}</Eyebrow>
            <SplitReveal text={t("Visibility that means something")} className="display text-[length:var(--text-display-md)]" />
            <ul className="mt-10 space-y-5 text-lg">
              {[
                "Youth development: your support reaches children from U7 upwards, every week of the season.",
                "Community: a neighbourhood club with more than a thousand supporters behind it.",
                "Competition: matchday presence with the Main Team in the Addis Ababa League.",
                "Transparency: contributions are recorded, verified and reported back to you.",
              ].map((line) => (
                <FadeIn as="p" key={line} className="flex gap-3"><Check className="mt-1 h-5 w-5 shrink-0 text-green-deep" aria-hidden />{t(line)}</FadeIn>
              ))}
            </ul>
          </div>
          <div className="lg:col-span-5 lg:col-start-8">
            <RevealImage src="/images/main-team-walkout.webp" alt={t("Shiromeda Tibeb FC players walking out")} sizes="(min-width:1024px) 40vw, 90vw" className="aspect-[4/5] rounded-[var(--radius-card)]" parallax={6} />
          </div>
        </Container>
      </section>

      {packages.length > 0 && (
        <section className="bg-ink py-24 text-chalk sm:py-32" aria-labelledby="packages-title">
          <Container>
            <Eyebrow index="02" className="mb-6 text-chalk/70">{t("Packages")}</Eyebrow>
            <h2 id="packages-title" className="display text-[length:var(--text-display-md)]">{t("Ways to partner")}</h2>
            <ul className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {packages.map((p, i) => (
                <FadeIn as="li" key={p.id} delay={i * 0.05} className="flex flex-col rounded-[var(--radius-card)] border border-white/10 bg-white/[0.03] p-7">
                  {p.logoUrl && <Image src={p.logoUrl} alt="" width={48} height={48} className="mb-4 h-12 w-12 object-contain" />}
                  <p className="display text-4xl">{t(p.name)}</p>
                  {p.contribution && <p className="mt-1 font-mono text-sm text-yellow">{p.contribution}</p>}
                  <p className="mt-4 text-chalk/70">{t(p.description)}</p>
                  {p.benefits.length > 0 && (
                    <ul className="mt-5 space-y-2 text-sm text-chalk/75">
                      {p.benefits.map((b) => <li key={b} className="flex gap-2"><Check className="h-4 w-4 shrink-0 text-green" aria-hidden />{t(b)}</li>)}
                    </ul>
                  )}
                  {(p.visibility || p.duration) && <p className="mt-4 text-xs text-chalk/50">{[p.visibility, p.duration].filter(Boolean).join(" · ")}</p>}
                  <a href={`/sponsorship?package=${p.id}#inquiry`} className="eyebrow mt-auto pt-6 text-sky hover:text-chalk">{t("Enquire about {name}", { name: t(p.name) })} →</a>
                </FadeIn>
              ))}
            </ul>
            <p className="mt-6 text-sm text-chalk/50">{t("Package details are tailored with each partner.")} {/* TODO: confirm with client — package pricing and benefits */}</p>
          </Container>
        </section>
      )}

      <section id="inquiry" className="surface-light scroll-mt-24 py-24 sm:py-32">
        <Container className="grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Eyebrow index="03" className="mb-6">{t("Inquiry")}</Eyebrow>
            <h2 className="display text-[length:var(--text-display-md)]">{t("Let's talk")}</h2>
            <p className="mt-6 text-weave/70">{t("Tell us about your organisation and what you'd like to achieve. We reply to every inquiry.")}</p>
            {sponsors.length > 0 && <p className="mt-8 text-sm text-weave/60">{t("Join {n} current partners already backing the club.", { n: sponsors.filter((x) => x.isCurrent).length })}</p>}
          </div>
          <div className="lg:col-span-7 lg:col-start-6">
            <InquiryForm packages={packages.map((p) => ({ id: p.id, name: t(p.name) }))} defaultPackage={pkg} />
          </div>
        </Container>
      </section>
    </>
  );
}
