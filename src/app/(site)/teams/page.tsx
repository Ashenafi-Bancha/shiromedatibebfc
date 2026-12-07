import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getTeams } from "@/server/queries";
import { Container, PageHero } from "@/components/ui/primitives";
import { FadeIn } from "@/components/ui/motion";
import { getT } from "@/i18n/server";
import { pick } from "@/i18n";
import { TEAM_HERO } from "@/lib/team-photos";

export const metadata: Metadata = {
  title: "Teams",
  description: "Shiromeda Tibeb FC teams: U7, U10, U13, U15, U17 and the Main Team in the Addis Ababa League.",
  alternates: { canonical: "/teams" },
};
export const revalidate = 300;

export default async function TeamsPage() {
  const [teams, { t, lang }] = await Promise.all([getTeams(), getT()]);
  const main = teams.find((x) => x.isMainTeam);
  const youth = teams.filter((x) => !x.isMainTeam);
  return (
    <>
      <PageHero eyebrow={t("Teams & development")} title={t("Six teams. One pathway.")} lead={t("Every Shiromeda Tibeb FC player follows the same thread: from the first touch in U7 to the Main Team in the Addis Ababa League.")} />
      <section className="bg-ink pb-24 text-chalk sm:pb-32">
        <Container className="space-y-5">
          {main && (
            <FadeIn>
              <Link href={`/teams/${main.slug}`} className="group relative isolate flex min-h-[70vh] items-end overflow-hidden rounded-[var(--radius-card)] p-6 sm:p-10" data-cursor={t("View")}>
                {(main.photoUrl ?? TEAM_HERO[main.slug]) && <Image src={main.photoUrl ?? TEAM_HERO[main.slug]} alt={t("{team} squad photo", { team: t(main.name) })} fill sizes="100vw" className="-z-10 object-cover transition-transform duration-[1.6s] ease-[var(--ease-out)] group-hover:scale-105" />}
                <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink via-ink/40 to-transparent" />
                <div className="flex w-full flex-col justify-between gap-6 sm:flex-row sm:items-end">
                  <div>
                    <p className="eyebrow text-yellow">{t(main.competition ?? main.ageCategory)}</p>
                    <h2 className="display mt-2 text-[length:var(--text-display-lg)]">{t(main.name)}</h2>
                    <p className="mt-3 max-w-xl text-chalk/80">{pick(lang, main.intro, main.introAm)}</p>
                  </div>
                  <ArrowUpRight className="h-12 w-12 shrink-0 text-chalk/60 transition-transform duration-500 group-hover:-translate-y-2 group-hover:translate-x-2 group-hover:text-yellow" aria-hidden />
                </div>
              </Link>
            </FadeIn>
          )}
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {youth.map((tm, i) => (
              <FadeIn as="li" key={tm.slug} delay={i * 0.06}>
                <Link href={`/teams/${tm.slug}`} className="group block overflow-hidden rounded-[var(--radius-card)] border border-white/10 bg-ink-2" data-cursor={t("View")}>
                  <div className="relative aspect-[4/3] overflow-hidden">
                    {(tm.photoUrl ?? TEAM_HERO[tm.slug]) && <Image src={tm.photoUrl ?? TEAM_HERO[tm.slug]} alt={t("{team} players", { team: t(tm.name) })} fill sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw" className="object-cover transition-transform duration-[1.4s] ease-[var(--ease-out)] group-hover:scale-105" />}
                  </div>
                  <div className="flex items-start justify-between gap-4 p-6">
                    <div>
                      <p className="eyebrow text-sky">{t(tm.ageCategory)}</p>
                      <h2 className="display mt-1 text-5xl">{t(tm.name)}</h2>
                      <p className="mt-3 text-sm text-chalk/65">{pick(lang, tm.intro, tm.introAm)}</p>
                    </div>
                    <ArrowUpRight className="h-6 w-6 shrink-0 text-chalk/40 transition-transform duration-500 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-yellow" aria-hidden />
                  </div>
                </Link>
              </FadeIn>
            ))}
          </ul>
        </Container>
      </section>
    </>
  );
}
