import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getMatch, getNews } from "@/server/queries";
import { Container, Eyebrow } from "@/components/ui/primitives";
import { formatDate, formatTime, SITE_URL } from "@/lib/site";
import { getT } from "@/i18n/server";
import { VideoEmbed } from "@/components/ui/VideoEmbed";
import { NewsCard } from "@/components/ui/cards";

const EVENT_LABEL: Record<string, string> = { GOAL: "Goal", ASSIST: "Assist", YELLOW: "Yellow card", RED: "Red card", SUB_IN: "On", SUB_OUT: "Off", OPP_GOAL: "Opponent goal" };

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const m = await getMatch((await params).slug);
  if (!m) return { title: "Match not found" };
  return { title: `Shiromeda Tibeb FC ${m.team.name} v ${m.opponent}`, description: `${m.competition?.name ?? "Match"} · ${formatDate(m.kickoff)}${m.venue ? ` · ${m.venue.name}` : ""}`, alternates: { canonical: `/matches/${m.slug}` } };
}

export default async function MatchPage({ params }: { params: Promise<{ slug: string }> }) {
  const m = await getMatch((await params).slug);
  if (!m) notFound();
  const { t, lang } = await getT();
  const us = `Shiromeda Tibeb FC${m.team.name === "Main Team" ? "" : ` ${m.team.name}`}`;
  const [home, away] = m.isHome ? [us, m.opponent] : [m.opponent, us];
  const usT = `${t("Shiromeda Tibeb FC")}${m.team.name === "Main Team" ? "" : ` ${t(m.team.name)}`}`;
  const [homeT, awayT] = m.isHome ? [usT, m.opponent] : [m.opponent, usT];
  const STATUS: Record<string, string> = { SCHEDULED: "Upcoming", LIVE: "Live", FULL_TIME: "Full time", POSTPONED: "Postponed", CANCELLED: "Cancelled" };
  const scored = m.goalsFor !== null && m.goalsAgainst !== null;
  const [hs, as] = m.isHome ? [m.goalsFor, m.goalsAgainst] : [m.goalsAgainst, m.goalsFor];
  const starters = m.lineups.filter((l) => l.starter);
  const subs = m.lineups.filter((l) => !l.starter);
  const photos = m.gallery.flatMap((g) => g.media).filter((x) => x.kind === "PHOTO");
  const related = (await getNews({ take: 20 })).filter((a) => a.title.toLowerCase().includes(m.opponent.toLowerCase())).slice(0, 3);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SportsEvent",
    name: `${home} v ${away}`,
    startDate: new Date(m.kickoff).toISOString(),
    sport: "Association football",
    eventStatus: m.status === "CANCELLED" ? "https://schema.org/EventCancelled" : m.status === "POSTPONED" ? "https://schema.org/EventPostponed" : "https://schema.org/EventScheduled",
    location: m.venue ? { "@type": "Place", name: m.venue.name, address: "Addis Ababa, Ethiopia" } : undefined,
    homeTeam: { "@type": "SportsTeam", name: home },
    awayTeam: { "@type": "SportsTeam", name: away },
    url: `${SITE_URL}/matches/${m.slug}`,
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <section className="grain relative isolate overflow-hidden bg-ink pb-16 pt-36 text-chalk sm:pt-44">
        <Image src="/images/match-action.webp" alt="" fill priority sizes="100vw" className="-z-10 object-cover opacity-25" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-ink/40 to-ink" />
        <Container className="relative z-[2] text-center">
          <Eyebrow className="mb-6 justify-center text-chalk/70">{t(m.competition?.name ?? "Fixture")} · {t(m.team.name)}</Eyebrow>
          <div className="grid items-center gap-6 sm:grid-cols-[1fr_auto_1fr]">
            <h1 className="sr-only">{homeT} {t("v")} {awayT}</h1>
            <p className="display text-[clamp(1.9rem,4.8vw,4.5rem)] sm:text-right">{homeT}</p>
            <p className="display rounded-[var(--radius-card)] bg-yellow px-6 py-2 text-[clamp(2.5rem,6.5vw,5.75rem)] text-ink tabular-nums">{scored ? `${hs}–${as}` : t("v")}</p>
            <p className="display text-[clamp(1.9rem,4.8vw,4.5rem)] sm:text-left">{awayT}</p>
          </div>
          <p className="mt-8 font-mono text-sm uppercase tracking-[0.12em] text-chalk/70">
            {formatDate(m.kickoff, { weekday: "long", day: "numeric", month: "long", year: "numeric" }, lang)} · {formatTime(m.kickoff)} {t("EAT")}
            {m.venue && (<> · <Link href={`/venues/${m.venue.slug}`} className="link-underline">{m.venue.name}</Link></>)}
          </p>
          <p className="eyebrow mt-3 text-sky">{t(STATUS[m.status] ?? m.status.replace("_", " "))}</p>
        </Container>
      </section>

      <section className="surface-light py-20">
        <Container className="grid gap-14 lg:grid-cols-12">
          <div className="space-y-12 lg:col-span-7">
            {m.events.length > 0 && (
              <div>
                <h2 className="display text-4xl">{t("Match events")}</h2>
                <ol className="mt-6 divide-y divide-weave/10 border-y border-weave/10">
                  {m.events.map((e) => (
                    <li key={e.id} className="grid grid-cols-[48px_1fr] gap-x-3 gap-y-1 py-3 text-sm sm:grid-cols-[60px_140px_1fr] sm:gap-0">
                      <span className="font-mono">{e.minute}&apos;</span>
                      <span className="eyebrow self-center">{t(EVENT_LABEL[e.type] ?? e.type)}</span>
                      <span className="col-start-2 sm:col-start-auto">{e.player ? (e.player.published ? <Link className="link-underline" href={`/players/${e.player.slug}`}>{e.player.fullName}</Link> : e.player.fullName) : e.note}</span>
                    </li>
                  ))}
                </ol>
              </div>
            )}
            {m.report ? (
              <div>
                <h2 className="display text-4xl">{t("Match report")}</h2>
                <p className="mt-6 whitespace-pre-line text-lg leading-relaxed text-weave/80">{m.report}</p>
              </div>
            ) : (
              <p className="text-weave/60">{m.status === "FULL_TIME" ? t("The match report will be published soon.") : t("Preview and report will appear here.")}</p>
            )}
            {m.highlightsUrl && <VideoEmbed url={m.highlightsUrl} title={t("{match} highlights", { match: `${homeT} ${t("v")} ${awayT}` })} />}
          </div>
          {(starters.length > 0 || subs.length > 0) && (
            <aside className="lg:col-span-4 lg:col-start-9">
              <h2 className="eyebrow mb-3">{t("Starting line-up")}</h2>
              <ul className="space-y-1">
                {starters.map((l) => (
                  <li key={l.id} className="flex gap-3"><span className="w-6 font-mono text-sky-deep">{l.player.jerseyNumber}</span>{l.player.fullName}</li>
                ))}
              </ul>
              {subs.length > 0 && (
                <>
                  <h2 className="eyebrow mb-3 mt-8">{t("Substitutes")}</h2>
                  <ul className="space-y-1 text-weave/75">
                    {subs.map((l) => (
                      <li key={l.id} className="flex gap-3"><span className="w-6 font-mono">{l.player.jerseyNumber}</span>{l.player.fullName}</li>
                    ))}
                  </ul>
                </>
              )}
            </aside>
          )}
        </Container>
      </section>

      {photos.length > 0 && (
        <section className="bg-ink py-16 text-chalk">
          <Container>
            <h2 className="display text-4xl">{t("Match photos")}</h2>
            <div className="mt-8 grid gap-3 sm:grid-cols-2 md:grid-cols-4">
              {photos.map((p) => (
                <div key={p.id} className="relative aspect-square overflow-hidden rounded-[var(--radius-card)]">
                  <Image src={p.url} alt={p.alt || p.caption || t("Match photo")} fill sizes="25vw" className="object-cover" />
                </div>
              ))}
            </div>
          </Container>
        </section>
      )}
      {related.length > 0 && (
        <section className="surface-light py-16">
          <Container>
            <h2 className="display text-4xl">{t("Related news")}</h2>
            <div className="mt-8 grid gap-8 sm:grid-cols-3">{related.map((a) => <NewsCard key={a.slug} a={a} />)}</div>
          </Container>
        </section>
      )}
    </>
  );
}
