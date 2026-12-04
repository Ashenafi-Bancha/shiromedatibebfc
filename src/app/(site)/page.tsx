import type { ReactNode } from "react";
import type { Metadata } from "next";
import {
  getAchievements,
  getCampaigns,
  getFeaturedPlayers,
  getHomeSections,
  getLevels,
  getNews,
  getResults,
  getSettings,
  getSponsors,
  getStories,
  getSupporters,
  getTeams,
  getUpcomingMatches,
} from "@/server/queries";
import { Hero } from "@/components/sections/home/Hero";
import { Intro } from "@/components/sections/home/Intro";
import { Motto } from "@/components/sections/Motto";
import { Pathway } from "@/components/sections/home/Pathway";
import { MainTeam } from "@/components/sections/home/MainTeam";
import { Players } from "@/components/sections/home/Players";
import { Stories } from "@/components/sections/home/Stories";
import { LatestNews, MatchCentre } from "@/components/sections/home/MatchesNews";
import { Achievements, Community } from "@/components/sections/home/Community";
import { SponsorWall, SupportSplit } from "@/components/sections/home/SupportSponsors";
import { Highlights } from "@/components/sections/home/Highlights";
import { ContactCta } from "@/components/sections/home/ContactCta";
import { CLUB_PHOTOS } from "@/lib/club-photos";
import { SITE_URL, MOTTO_AM, MOTTO_EN } from "@/lib/site";
import { getLang } from "@/i18n/server";
import { pick } from "@/i18n";

export const revalidate = 60;

const DEFAULT_ORDER = ["hero", "intro", "pathway", "mainTeam", "players", "stories", "matches", "news", "achievements", "community", "support", "sponsors", "highlights", "contact"];

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default async function HomePage() {
  const [settings, sections, teams, players, stories, upcoming, results, news, achievements, levels, campaigns, sponsors, supporters] = await Promise.all([
    getSettings(),
    getHomeSections(),
    getTeams(),
    getFeaturedPlayers(),
    getStories(),
    getUpcomingMatches(4),
    getResults(4),
    getNews({ take: 3 }),
    getAchievements(),
    getLevels(),
    getCampaigns(),
    getSponsors(),
    getSupporters(),
  ]);
  const lang = await getLang();

  const founded = settings?.foundedLabel ?? "2004 E.C.";
  // Figure supplied by the club in the brief (1,000+), shown until staff change it. TODO: confirm with client.
  const supportersCount = settings ? settings.supporterCount : 1000;
  const mainTeam = teams.find((t) => t.isMainTeam);
  const nextMain = mainTeam ? upcoming.find((m) => m.team.slug === mainTeam.slug) : undefined;

  const blocks: Record<string, ReactNode> = {
    hero: <Hero headline={pick(lang, settings?.heroHeadline ?? "Developing Talent. Building Futures. Inspiring Football.", settings?.heroHeadlineAm)} intro={pick(lang, settings?.heroIntro ?? "", settings?.heroIntroAm)} founded={founded} />,
    intro: (
      <>
        <Intro text={pick(lang, settings?.introText ?? "", settings?.introTextAm)} supporters={supportersCount} teamCount={teams.length || 6} founded={founded} />
        <Motto amharic={settings ? settings.mottoAmharic : MOTTO_AM} english={settings ? settings.motto : MOTTO_EN} />
      </>
    ),
    pathway: teams.length ? <Pathway teams={teams.map((t) => ({ ...t, intro: pick(lang, t.intro, t.introAm) }))} /> : null,
    mainTeam: <MainTeam intro={pick(lang, mainTeam?.intro ?? "", mainTeam?.introAm)} competition={mainTeam?.competition ?? "Addis Ababa League"} next={nextMain ? { opponent: nextMain.opponent, kickoff: nextMain.kickoff, venue: nextMain.venue, slug: nextMain.slug } : null} />,
    players: <Players players={players} />,
    stories: <Stories stories={stories} />,
    matches: <MatchCentre upcoming={upcoming} results={results} />,
    news: <LatestNews news={news} />,
    achievements: <Achievements items={achievements} />,
    community: <Community supporters={supportersCount} levels={levels} />,
    support: <SupportSplit campaigns={campaigns.filter((c) => c.status === "ACTIVE")} />,
    sponsors: <SponsorWall sponsors={sponsors} supporters={supporters.filter((s) => s.featured)} />,
    highlights: <Highlights shots={[...CLUB_PHOTOS]} />,
    contact: <ContactCta s={settings} />,
  };

  const order = sections.length ? sections.filter((s) => s.enabled).map((s) => s.key) : DEFAULT_ORDER;
  // The hero always leads, even if an admin reorders.
  const keys = ["hero", ...order.filter((k) => k !== "hero")];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SportsOrganization",
    name: settings?.clubName ?? "Shiromeda Tibeb FC",
    alternateName: settings?.clubNameAmharic ?? undefined,
    sport: "Association football",
    url: SITE_URL,
    logo: `${SITE_URL}/images/crest.png`,
    foundingDate: "2011", // 2004 E.C. ≈ 2011/12 G.C.  TODO: confirm with client
    address: { "@type": "PostalAddress", addressLocality: "Addis Ababa", addressCountry: "ET", streetAddress: settings?.address ?? undefined },
    email: settings?.email ?? undefined,
    telephone: settings?.phone ?? undefined,
    sameAs: [settings?.facebook, settings?.instagram, settings?.tiktok, settings?.youtube, settings?.telegram, settings?.x].filter(Boolean),
    memberOf: { "@type": "SportsOrganization", name: "Addis Ababa League" },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      {keys.map((k) => (
        <div key={k} className="contents">
          {blocks[k] ?? null}
        </div>
      ))}
    </>
  );
}
