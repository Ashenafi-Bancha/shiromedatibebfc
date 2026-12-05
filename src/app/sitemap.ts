import type { MetadataRoute } from "next";
import { db, safe } from "@/server/db";
import { SITE_URL } from "@/lib/site";

export const revalidate = 3600;

const STATIC = ["", "/about", "/teams", "/players", "/success-stories", "/staff", "/matches", "/news", "/media", "/membership", "/sponsorship", "/support", "/supporters", "/contact", "/privacy"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const [teams, players, stories, news, matches, venues, campaigns] = await Promise.all([
    safe(() => db.team.findMany({ where: { published: true, archivedAt: null }, select: { slug: true, updatedAt: true } }), []),
    // Youth profiles are noindex, so they stay out of the sitemap too.
    safe(() => db.player.findMany({ where: { published: true, archivedAt: null, isYouth: false }, select: { slug: true, updatedAt: true } }), []),
    safe(() => db.successStory.findMany({ where: { published: true }, select: { slug: true, updatedAt: true } }), []),
    safe(() => db.newsArticle.findMany({ where: { published: true }, select: { slug: true, updatedAt: true } }), []),
    safe(() => db.match.findMany({ where: { published: true }, select: { slug: true, updatedAt: true }, take: 2000 }), []),
    safe(() => db.venue.findMany({ where: { active: true }, select: { slug: true, updatedAt: true } }), []),
    safe(() => db.fundraisingCampaign.findMany({ where: { published: true }, select: { slug: true, updatedAt: true } }), []),
  ]);
  const map = (base: string, rows: { slug: string; updatedAt: Date }[], priority: number) =>
    rows.map((r) => ({ url: `${SITE_URL}${base}/${r.slug}`, lastModified: r.updatedAt, priority }));
  return [
    ...STATIC.map((p) => ({ url: `${SITE_URL}${p}`, lastModified: now, changeFrequency: "weekly" as const, priority: p === "" ? 1 : 0.7 })),
    ...map("/teams", teams, 0.7),
    ...map("/players", players, 0.5),
    ...map("/success-stories", stories, 0.6),
    ...map("/news", news, 0.6),
    ...map("/matches", matches, 0.5),
    ...map("/venues", venues, 0.4),
    ...map("/support", campaigns, 0.6),
  ];
}
