import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getResults, getTeam, getUpcomingMatches } from "@/server/queries";
import { Container, EmptyState, Eyebrow } from "@/components/ui/primitives";
import { FadeIn, SplitReveal } from "@/components/ui/motion";
import { MatchRow, PlayerCard } from "@/components/ui/cards";
import { ButtonLink } from "@/components/ui/Button";
import { getT } from "@/i18n/server";
import { pick } from "@/i18n";
import { MediaWall } from "@/components/sections/MediaWall";
import { TEAM_HERO, teamPhotos } from "@/lib/team-photos";

export const revalidate = 120;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const t = await getTeam((await params).slug);
  if (!t) return { title: "Team not found" };
  return {
    title: `${t.name} — ${t.ageCategory}`,
    description: t.intro || `Squad, fixtures and results for Shiromeda Tibeb FC ${t.name}.`,
    alternates: { canonical: `/teams/${t.slug}` },
    openGraph: (t.photoUrl ?? TEAM_HERO[t.slug]) ? { images: [t.photoUrl ?? TEAM_HERO[t.slug]] } : undefined,
  };
}

export default async function TeamPage({ params }: { params: Promise<{ slug: string }> }) {
  const team = await getTeam((await params).slug);
  if (!team) notFound();
  const { t, lang } = await getT();
  const STAT_FULL: Record<string, string> = { P: "Played", W: "Won", D: "Drawn", L: "Lost", GF: "Goals for", GA: "Goals against" };
  const [upcoming, results] = await Promise.all([getUpcomingMatches(6, team.id), getResults(8, team.id)]);
  const played = results.filter((r) => r.goalsFor !== null && r.goalsAgainst !== null);
  const stats = played.length
    ? {
        P: played.length,
        W: played.filter((r) => r.goalsFor! > r.goalsAgainst!).length,
        D: played.filter((r) => r.goalsFor === r.goalsAgainst).length,
        L: played.filter((r) => r.goalsFor! < r.goalsAgainst!).length,
        GF: played.reduce((a, r) => a + r.goalsFor!, 0),
        GA: played.reduce((a, r) => a + r.goalsAgainst!, 0),
      }
    : null;
  const coaches = team.staff;
  const hero = team.photoUrl ?? TEAM_HERO[team.slug] ?? null;
  const teamName = t(team.name);
  // The club's own team photos first, then any photos staff add to this team's galleries in the admin.
  const gallery = [
    ...teamPhotos(team.slug)
      .filter((p) => p.src !== hero)
      .map((p) => ({ src: p.src, alt: p.alt ? t(p.alt) : t("{team} players", { team: teamName }) })),
    ...team.galleries
      .flatMap((g) => g.media)
      .filter((m) => m.kind === "PHOTO")
      .map((m) => ({ src: m.url, alt: m.alt || m.caption || teamName })),
  ];

  return (
    <>
      <section className="grain relative isolate flex min-h-[86svh] items-end overflow-hidden bg-ink text-chalk">
        {hero && <Image src={hero} alt={t("{team} team photo", { team: teamName })} fill priority sizes="100vw" className="-z-10 object-cover" />}
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink via-ink/50 to-ink/20" />
        <Container className="relative z-[2] pb-16 pt-40">
          <Eyebrow className="mb-6 text-chalk/75">{t(team.isMainTeam ? team.competition ?? "Senior team" : team.ageCategory)}</Eyebrow>
          <SplitReveal as="h1" text={t(team.name)} immediate className="display text-[length:var(--text-display-xl)]" />
          <FadeIn delay={0.3} className="mt-6 max-w-2xl text-lg text-chalk/80">{pick(lang, team.intro, team.introAm)}</FadeIn>
        </Container>
      </section>

      {stats && (
        <section className="border-y border-white/10 bg-ink-2 text-chalk" aria-label={t("Season record")}>
          <Container className="grid sm:grid-cols-3 lg:grid-cols-6">
            {Object.entries(stats).map(([k, v]) => (
              <div key={k} className="flex items-baseline justify-between border-b border-white/10 px-1 py-4 last:border-b-0 sm:block sm:border-b-0 sm:border-r sm:px-4 sm:py-6 sm:last:border-r-0">
                <p className="eyebrow text-chalk/55" title={t(STAT_FULL[k])}>{lang === "am" ? t(STAT_FULL[k]) : k}</p>
                <p className="display mt-1 text-4xl">{v}</p>
              </div>
            ))}
          </Container>
        </section>
      )}

      <section className="bg-ink py-20 text-chalk sm:py-28">
        <Container>
          <h2 className="display text-[length:var(--text-display-md)]">{t("Squad")}</h2>
          {team.players.length ? (
            <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {team.players.map((p) => (
                <PlayerCard key={p.id} p={{ ...p, team: { name: team.name } }} />
              ))}
            </div>
          ) : (
            <EmptyState className="mt-12" title={t("Squad list coming soon")} body={team.isMainTeam ? t("The registered squad will be published once confirmed.") : t("Youth squads are published only with parental consent.")} />
          )}
        </Container>
      </section>

      {coaches.length > 0 && (
        <section className="surface-light py-20 sm:py-28">
          <Container>
            <h2 className="display text-[length:var(--text-display-md)]">{t("Coaching staff")}</h2>
            <ul className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {coaches.map((c) => (
                <li key={c.id}>
                  <div className="relative aspect-[3/4] overflow-hidden rounded-[var(--radius-card)] bg-chalk-2">
                    {c.photoUrl && <Image src={c.photoUrl} alt={c.name} fill sizes="(min-width:1024px) 25vw, 50vw" className="object-cover" />}
                  </div>
                  <p className="eyebrow mt-4 text-sky-deep">{t(c.role)}</p>
                  <p className="display text-3xl">{c.name}</p>
                </li>
              ))}
            </ul>
          </Container>
        </section>
      )}

      <section className="bg-ink py-20 text-chalk sm:py-28">
        <Container className="grid gap-16 lg:grid-cols-2">
          <div>
            <h2 className="eyebrow mb-2 text-yellow">{t("Upcoming")}</h2>
            {upcoming.length ? upcoming.map((m) => <MatchRow key={m.slug} m={m} />) : <EmptyState title={t("No fixtures yet")} />}
          </div>
          <div>
            <h2 className="eyebrow mb-2 text-sky">{t("Results")}</h2>
            {results.length ? results.map((m) => <MatchRow key={m.slug} m={m} />) : <EmptyState title={t("No results yet")} />}
          </div>
        </Container>
      </section>

      {(team.achievements.length > 0 || team.trainingInfo) && (
        <section className="surface-light py-20 sm:py-28">
          <Container className="grid gap-14 lg:grid-cols-2">
            {team.trainingInfo && (
              <div>
                <h2 className="display text-5xl">{t("Training & activities")}</h2>
                <p className="mt-6 whitespace-pre-line text-lg text-weave/75">{team.trainingInfo}</p>
              </div>
            )}
            {team.achievements.length > 0 && (
              <div>
                <h2 className="display text-5xl">{t("Achievements")}</h2>
                <ul className="mt-6 divide-y divide-weave/10">
                  {team.achievements.map((a) => (
                    <li key={a.id} className="py-4">
                      <span className="font-mono text-sm text-sky-deep">{a.year}</span>
                      <p className="display text-2xl">{a.title}</p>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </Container>
        </section>
      )}

      {gallery.length > 0 && (
        <section aria-labelledby="team-gallery" className="bg-ink py-20 text-chalk sm:py-28">
          <Container>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 id="team-gallery" className="display text-[length:var(--text-display-md)]">{t("Gallery")}</h2>
              <p className="eyebrow text-chalk/55">{t("{count} photos", { count: gallery.length })}</p>
            </div>
            <MediaWall photos={gallery} />
          </Container>
        </section>
      )}

      <section className="bg-sky py-16 text-ink">
        <Container className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
          <p className="display text-4xl sm:text-5xl">{team.isMainTeam ? t("Back the Main Team this season.") : t("Want to join {team}?", { team: t(team.name) })}</p>
          <ButtonLink href={team.isMainTeam ? "/membership" : "/contact?topic=player-registration"} variant="dark" arrow>
            {team.isMainTeam ? t("Become a member") : t("Ask about registration")}
          </ButtonLink>
        </Container>
      </section>
    </>
  );
}
