import Image from "next/image";
import { ButtonLink } from "@/components/ui/Button";
import { Container, Eyebrow } from "@/components/ui/primitives";
import { FadeIn, Parallax, SplitReveal } from "@/components/ui/motion";
import { formatDate, formatTime } from "@/lib/site";
import { getT } from "@/i18n/server";

type NextMatch = { opponent: string; kickoff: Date; venue: { name: string } | null; slug: string } | null;

export async function MainTeam({ intro, competition, next }: { intro: string; competition: string; next: NextMatch }) {
  const { t, lang } = await getT();
  return (
    <section aria-labelledby="main-team-title" className="relative isolate overflow-hidden bg-ink text-chalk">
      <div className="absolute inset-0 -z-10">
        <Parallax speed={-14} className="absolute inset-[-12%_0]">
          <Image src="/images/main-team-official.webp" alt="" fill sizes="100vw" className="object-cover object-[50%_35%]" />
        </Parallax>
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/55 to-ink/30" />
        <div className="absolute inset-0 bg-gradient-to-r from-ink/80 to-transparent" />
      </div>
      <Container className="flex min-h-[92svh] flex-col justify-end py-20 sm:py-28">
        <Eyebrow index="03" className="mb-6 text-chalk/75">
          {t("Main team spotlight")}
        </Eyebrow>
        <SplitReveal as="h2" text={t("The Main Team")} className="display text-[length:var(--text-display-xl)] text-chalk" />
        <div className="mt-10 grid gap-8 lg:grid-cols-12 lg:items-end">
          <FadeIn className="max-w-xl text-lg text-chalk/80 lg:col-span-6">{intro}</FadeIn>
          <FadeIn delay={0.15} className="lg:col-span-6 lg:justify-self-end">
            <div className="w-full max-w-md rounded-[var(--radius-card)] border border-white/15 bg-ink/45 p-6 backdrop-blur-xl">
              <p className="eyebrow text-yellow">{t("Competing in")}</p>
              <p className="display mt-1 text-4xl">{t(competition)}</p>
              <div className="my-5 h-px bg-white/15" />
              {next ? (
                <a href={`/matches/${next.slug}`} className="block">
                  <p className="eyebrow text-chalk/60">{t("Next fixture")}</p>
                  <p className="display mt-1 text-2xl">{t("v {opponent}", { opponent: next.opponent })}</p>
                  <p className="mt-1 font-mono text-xs uppercase tracking-[0.1em] text-chalk/70">
                    {formatDate(next.kickoff, { weekday: "short", day: "numeric", month: "short" }, lang)} · {formatTime(next.kickoff)}
                    {next.venue ? ` · ${next.venue.name}` : ""}
                  </p>
                </a>
              ) : (
                <p className="text-sm text-chalk/65">{t("Fixtures are published here as soon as the league confirms them.")}</p>
              )}
              <div className="mt-6 flex flex-wrap gap-3">
                <ButtonLink href="/teams/main-team" arrow>
                  {t("Meet the team")}
                </ButtonLink>
                <ButtonLink href="/matches" variant="outline" className="text-chalk">
                  {t("Match centre")}
                </ButtonLink>
              </div>
            </div>
          </FadeIn>
        </div>
      </Container>
    </section>
  );
}
