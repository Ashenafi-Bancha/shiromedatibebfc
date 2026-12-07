import type { Metadata } from "next";
import Image from "next/image";
import { getSettings, getTimeline } from "@/server/queries";
import { Container, Eyebrow, PageHero } from "@/components/ui/primitives";
import { FadeIn, RevealImage, SplitReveal } from "@/components/ui/motion";
import { ButtonLink } from "@/components/ui/Button";
import { Motto } from "@/components/sections/Motto";
import { MOTTO_AM, MOTTO_EN } from "@/lib/site";
import { getT } from "@/i18n/server";
import { pick } from "@/i18n";
import { Award, Handshake, Rocket, Shield, Sparkles, Sprout, Users, type LucideIcon } from "lucide-react";

// Descriptions for the club's core values, keyed by the English value name set in Admin → Settings.
// A value without an entry here shows as a badge without a description.
// TODO: confirm with client — the descriptions are drafted from the club's brief.
const VALUE_META: Record<string, { icon: LucideIcon; body: string }> = {
  Discipline: { icon: Shield, body: "Turning up on time, training with focus and playing by the rules." },
  Development: { icon: Sprout, body: "Every player, at every age, gets better season after season." },
  Community: { icon: Users, body: "A club built by Shiromeda, for Shiromeda, with families and supporters behind it." },
  Ambition: { icon: Rocket, body: "Aiming for the Premier League and the national team, one step at a time." },
  Excellence: { icon: Award, body: "High standards in training, in matches and in how the club is run." },
  Respect: { icon: Handshake, body: "For teammates, opponents, referees, coaches and parents." },
};
const VALUE_TONES = [
  { text: "text-chalk", badge: "bg-chalk/10 text-chalk", hover: "hover:border-chalk/40" },
  { text: "text-yellow", badge: "bg-yellow/15 text-yellow", hover: "hover:border-yellow/50" },
  { text: "text-sky", badge: "bg-sky/15 text-sky", hover: "hover:border-sky/50" },
];

export const metadata: Metadata = {
  title: "The Club",
  description: "History, mission, vision and values of Shiromeda Tibeb FC, founded in 2004 E.C. in Shiromeda, Addis Ababa.",
  alternates: { canonical: "/about" },
};
export const revalidate = 300;

export default async function AboutPage() {
  const [s, timeline, { t, lang }] = await Promise.all([getSettings(), getTimeline(), getT()]);
  const coreValues = pick(lang, s?.coreValues ?? [], s?.coreValuesAm);
  const objectives = pick(lang, s?.objectives ?? [], s?.objectivesAm);
  return (
    <>
      <PageHero eyebrow={t("Founded {year}", { year: t(s?.foundedLabel ?? "2004 E.C.") })} title={t("Woven in Shiromeda")} ethiopic={lang === "en" ? (s?.clubNameAmharic ?? undefined) : undefined} lead={pick(lang, s?.introText, s?.introTextAm)} />
      <Motto amharic={s ? s.mottoAmharic : MOTTO_AM} english={s ? s.motto : MOTTO_EN} />

      <section className="surface-light py-24 sm:py-32">
        <Container className="grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <RevealImage src="/images/squad-lineup.webp" alt={t("A Shiromeda Tibeb FC youth squad lined up before a match")} sizes="(min-width:1024px) 40vw, 90vw" className="aspect-[4/5] rounded-[var(--radius-card)]" parallax={6} />
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <Eyebrow index="01" className="mb-6">{t("Our history")}</Eyebrow>
            <SplitReveal text={t("A neighbourhood club with a long thread")} className="display text-[length:var(--text-display-md)]" />
            <FadeIn className="mt-8 whitespace-pre-line text-lg leading-relaxed text-weave/75">{pick(lang, s?.history, s?.historyAm)}</FadeIn>
          </div>
        </Container>
      </section>

      <section className="bg-ink py-24 text-chalk sm:py-32">
        <Container className="grid gap-px overflow-hidden rounded-[var(--radius-card)] border border-white/10 bg-white/10 md:grid-cols-2">
          {[
            { k: "Mission", v: pick(lang, s?.mission, s?.missionAm), c: "text-yellow" },
            { k: "Vision", v: pick(lang, s?.vision, s?.visionAm), c: "text-sky" },
          ].map((b) => (
            <FadeIn key={b.k} className="bg-ink p-8 sm:p-12">
              <p className={`eyebrow ${b.c}`}>{t(b.k)}</p>
              <p className="mt-5 text-2xl font-semibold leading-snug text-chalk sm:text-3xl">{b.v}</p>
            </FadeIn>
          ))}
        </Container>
        {coreValues.length ? (
          <Container className="mt-20">
            <Eyebrow index="02" className="mb-8 text-chalk/70">{t("Core values")}</Eyebrow>
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {coreValues.map((v, i) => {
                const meta = VALUE_META[s?.coreValues?.[i] ?? v] ?? null;
                const Icon = meta?.icon ?? Sparkles;
                const tone = VALUE_TONES[i % VALUE_TONES.length];
                return (
                  <FadeIn as="li" key={v} delay={i * 0.06} className="group h-full">
                    <div className={`flex h-full flex-col rounded-[var(--radius-card)] border border-white/10 bg-white/[0.03] p-6 transition-colors duration-300 sm:p-8 ${tone.hover}`}>
                      <div className="flex items-center gap-4">
                        <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-full ${tone.badge}`}>
                          <Icon className="h-6 w-6" aria-hidden />
                        </span>
                        <h3 className={`display text-[clamp(1.6rem,2.6vw,2.25rem)] ${tone.text}`}>{v}</h3>
                      </div>
                      {meta && <p className="mt-5 leading-relaxed text-chalk/70">{t(meta.body)}</p>}
                    </div>
                  </FadeIn>
                );
              })}
            </ul>
          </Container>
        ) : null}
      </section>

      <section className="surface-light py-24 sm:py-32">
        <Container className="grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <Eyebrow index="03" className="mb-6">{t("Football philosophy")}</Eyebrow>
            <SplitReveal text={t("Players first. Results follow.")} className="display text-[length:var(--text-display-md)]" />
            <FadeIn className="mt-8 text-lg leading-relaxed text-weave/75">{pick(lang, s?.philosophy, s?.philosophyAm)}</FadeIn>
            {objectives.length ? (
              <>
                <h3 className="eyebrow mb-4 mt-14">{t("Club objectives")}</h3>
                <ol className="divide-y divide-weave/10 border-y border-weave/10">
                  {objectives.map((o, i) => (
                    <li key={o} className="grid grid-cols-[48px_1fr] py-4">
                      <span className="font-mono text-sm text-sky-deep">{String(i + 1).padStart(2, "0")}</span>
                      <span className="text-lg">{o}</span>
                    </li>
                  ))}
                </ol>
              </>
            ) : null}
          </div>
          <div className="space-y-10 lg:col-span-5 lg:col-start-8">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[var(--radius-card)]">
              <Image src="/images/coach-2.webp" alt={t("A Shiromeda Tibeb FC coach at training")} fill sizes="(min-width:1024px) 35vw, 90vw" className="object-cover" />
            </div>
            <div>
              <h3 className="eyebrow mb-3">{t("Community impact")}</h3>
              <p className="text-lg text-weave/75">{pick(lang, s?.communityImpact, s?.communityImpactAm)}</p>
            </div>
            <div>
              <h3 className="eyebrow mb-3">{t("Future ambitions")}</h3>
              <p className="text-lg text-weave/75">{pick(lang, s?.ambitions, s?.ambitionsAm)}</p>
            </div>
          </div>
        </Container>
      </section>

      <section className="bg-ink-2 py-24 text-chalk sm:py-32" aria-labelledby="timeline-title">
        <Container>
          <Eyebrow index="04" className="mb-6 text-chalk/70">{t("Timeline")}</Eyebrow>
          <SplitReveal text={t("Milestones")} className="display text-[length:var(--text-display-md)]" />
          {timeline.length ? (
            <ol className="relative mt-16 border-l border-white/15 pl-8 sm:pl-14">
              {timeline.map((m, i) => (
                <FadeIn as="li" key={m.id} delay={i * 0.04} className="relative pb-16 last:pb-0">
                  <span className="absolute -left-[calc(2rem+7px)] top-2 h-3.5 w-3.5 rotate-45 bg-yellow sm:-left-[calc(3.5rem+7px)]" aria-hidden />
                  <p className="eyebrow text-sky">{m.dateLabel} · {t(m.milestoneType)}</p>
                  <h3 className="display mt-2 text-4xl">{m.title}</h3>
                  <p className="mt-3 max-w-2xl text-chalk/70">{m.description}</p>
                  {m.achievements && <p className="mt-3 text-sm text-yellow/80">{m.achievements}</p>}
                  {m.imageUrl && (
                    <div className="relative mt-6 aspect-[16/9] max-w-2xl overflow-hidden rounded-[var(--radius-card)]">
                      <Image src={m.imageUrl} alt={m.title} fill sizes="(min-width:1024px) 45vw, 90vw" className="object-cover" />
                    </div>
                  )}
                </FadeIn>
              ))}
            </ol>
          ) : (
            <FadeIn className="mt-12 max-w-2xl text-chalk/65">
              {t("The club is compiling its official timeline from its own records. Milestones appear here once the club has confirmed them. We won't publish history that hasn't been verified.")}
            </FadeIn>
          )}
          <div className="mt-16 flex flex-wrap gap-3">
            <ButtonLink href="/teams" arrow>{t("Our teams")}</ButtonLink>
            <ButtonLink href="/staff" variant="outline" className="text-chalk">{t("Coaches & staff")}</ButtonLink>
          </div>
        </Container>
      </section>
    </>
  );
}
