import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { MapPin } from "lucide-react";
import { getResults, getTeams, getUpcomingMatches, getVenues } from "@/server/queries";
import { Container, EmptyState, PageHero } from "@/components/ui/primitives";
import { MatchRow } from "@/components/ui/cards";
import { getT } from "@/i18n/server";

export const metadata: Metadata = {
  title: "Match Centre",
  description: "Fixtures, results and venues for every Shiromeda Tibeb FC team, including the Main Team in the Addis Ababa League.",
  alternates: { canonical: "/matches" },
};

export default async function MatchesPage({ searchParams }: { searchParams: Promise<{ team?: string }> }) {
  const { team: teamSlug } = await searchParams;
  const [teams, { t }] = await Promise.all([getTeams(), getT()]);
  const team = teams.find((x) => x.slug === teamSlug);
  const [upcoming, results, venues] = await Promise.all([getUpcomingMatches(30, team?.id), getResults(30, team?.id), getVenues()]);

  return (
    <>
      <PageHero eyebrow={t("Match centre")} title={t("Fixtures & results")} lead={t("Every confirmed fixture and official result, for all six teams.")} />
      <section className="bg-ink pb-24 text-chalk">
        <Container>
          <nav aria-label={t("Filter by team")} className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-2">
            {[{ slug: "", name: "All teams" }, ...teams].map((x) => {
              const active = (x.slug || undefined) === team?.slug;
              return (
                <Link
                  key={x.slug || "all"}
                  href={x.slug ? `/matches?team=${x.slug}` : "/matches"}
                  aria-current={active ? "page" : undefined}
                  className={`shrink-0 rounded-full border px-4 py-2 text-sm uppercase tracking-[0.08em] transition-colors ${active ? "border-yellow bg-yellow text-ink" : "border-white/20 text-chalk/75 hover:border-white/50"}`}
                >
                  {t(x.name)}
                </Link>
              );
            })}
          </nav>
          <div className="mt-14 grid gap-16 lg:grid-cols-2">
            <div>
              <h2 className="eyebrow mb-2 text-yellow">{t("Upcoming")}</h2>
              {upcoming.length ? upcoming.map((m) => <MatchRow key={m.slug} m={m} />) : <EmptyState title={t("No fixtures published")} body={t("Check back soon, fixtures appear once confirmed.")} />}
            </div>
            <div>
              <h2 className="eyebrow mb-2 text-sky">{t("Results")}</h2>
              {results.length ? results.map((m) => <MatchRow key={m.slug} m={m} />) : <EmptyState title={t("No results yet")} body={t("Only official results are published.")} />}
            </div>
          </div>
        </Container>
      </section>
      <section className="surface-light py-20 sm:py-28" aria-labelledby="venues-title">
        <Container>
          <h2 id="venues-title" className="display text-[length:var(--text-display-md)]">{t("Where we play")}</h2>
          <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {venues.map((v, i) => (
              <li key={v.id}>
                <Link href={`/venues/${v.slug}`} className="group block">
                  <div className="relative aspect-[4/3] overflow-hidden rounded-[var(--radius-card)] bg-chalk-2">
                    <Image src={v.photoUrl ?? ["/images/officials-captains.webp", "/images/coin-toss.webp", "/images/match-action.webp", "/images/main-team-walkout.webp"][i % 4]} alt={v.photoUrl ? v.name : ""} fill sizes="(min-width:1024px) 25vw, 50vw" className="object-cover transition-transform duration-[1.2s] ease-[var(--ease-out)] group-hover:scale-105" />
                  </div>
                  <p className="display mt-4 text-3xl group-hover:text-sky-deep">{v.name}</p>
                  {v.location && <p className="mt-1 flex items-center gap-1 text-sm text-weave/60"><MapPin className="h-3.5 w-3.5" aria-hidden /> {v.location}</p>}
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </section>
    </>
  );
}
