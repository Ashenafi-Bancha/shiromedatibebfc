import "server-only";
import { cache } from "react";
import { db, safe } from "./db";

/** Public read layer. Only published / visible records ever leave this file. */

export const getSettings = cache(() => safe(() => db.siteSettings.findUnique({ where: { id: 1 } }), null));

export const getHomeSections = cache(() =>
  safe(() => db.homeSection.findMany({ orderBy: { order: "asc" } }), [] as { key: string; label: string; order: number; enabled: boolean }[]),
);

export const getTeams = cache(() =>
  safe(() => db.team.findMany({ where: { published: true, archivedAt: null }, orderBy: { order: "asc" }, include: { _count: { select: { players: { where: { published: true, archivedAt: null } } } } } }), []),
);

export const getTeam = cache((slug: string) =>
  safe(
    () =>
      db.team.findFirst({
        where: { slug, published: true, archivedAt: null },
        include: {
          players: { where: { published: true, archivedAt: null }, orderBy: [{ jerseyNumber: "asc" }, { fullName: "asc" }] },
          staff: { where: { published: true }, orderBy: { order: "asc" } },
          achievements: { where: { published: true }, orderBy: { order: "asc" } },
          galleries: { where: { published: true }, include: { media: { where: { published: true }, orderBy: { order: "asc" }, take: 8 } } },
        },
      }),
    null,
  ),
);

const playerPublic = {
  id: true,
  slug: true,
  fullName: true,
  photoUrl: true,
  showPhoto: true,
  jerseyNumber: true,
  position: true,
  featured: true,
  season: true,
  team: { select: { name: true, slug: true } },
} as const;

export const getPlayers = cache((filters: { q?: string; team?: string; position?: string; season?: string } = {}) =>
  safe(
    () =>
      db.player.findMany({
        where: {
          published: true,
          archivedAt: null,
          ...(filters.q ? { fullName: { contains: filters.q, mode: "insensitive" as const } } : {}),
          ...(filters.team ? { team: { slug: filters.team } } : {}),
          ...(filters.position ? { position: filters.position as never } : {}),
          ...(filters.season ? { season: filters.season } : {}),
        },
        select: playerPublic,
        orderBy: [{ featured: "desc" }, { fullName: "asc" }],
        take: 200,
      }),
    [],
  ),
);

export const getFeaturedPlayers = cache(() =>
  safe(() => db.player.findMany({ where: { published: true, featured: true, archivedAt: null }, select: playerPublic, take: 8 }), []),
);

export const getPlayer = cache((slug: string) =>
  safe(
    () =>
      db.player.findFirst({
        where: { slug, published: true, archivedAt: null },
        include: {
          team: { select: { name: true, slug: true } },
          stats: { orderBy: { season: "desc" } },
          achievements: true,
          career: { orderBy: { order: "asc" } },
          successStory: { select: { slug: true, published: true } },
        },
      }),
    null,
  ),
);

export const getStories = cache(() =>
  safe(() => db.successStory.findMany({ where: { published: true }, orderBy: [{ featured: "desc" }, { order: "asc" }] }), []),
);
export const getStory = cache((slug: string) => safe(() => db.successStory.findFirst({ where: { slug, published: true } }), null));

export const getStaff = cache(() =>
  safe(() => db.staff.findMany({ where: { published: true }, orderBy: [{ group: "asc" }, { order: "asc" }], include: { team: { select: { name: true, slug: true } } } }), []),
);

const matchInclude = { team: { select: { name: true, slug: true } }, venue: { select: { name: true, slug: true } }, competition: { select: { name: true } } } as const;

export const getUpcomingMatches = cache((take = 6, teamId?: string) =>
  safe(
    () =>
      db.match.findMany({
        where: { published: true, status: { in: ["SCHEDULED", "LIVE", "POSTPONED"] }, kickoff: { gte: new Date(Date.now() - 3 * 3600e3) }, ...(teamId ? { teamId } : {}) },
        orderBy: { kickoff: "asc" },
        include: matchInclude,
        take,
      }),
    [],
  ),
);

export const getResults = cache((take = 6, teamId?: string) =>
  safe(
    () =>
      db.match.findMany({
        where: { published: true, status: "FULL_TIME", ...(teamId ? { teamId } : {}) },
        orderBy: { kickoff: "desc" },
        include: matchInclude,
        take,
      }),
    [],
  ),
);

export const getMatch = cache((slug: string) =>
  safe(
    () =>
      db.match.findFirst({
        where: { slug, published: true },
        include: {
          ...matchInclude,
          events: { orderBy: { minute: "asc" }, include: { player: { select: { fullName: true, slug: true, published: true } } } },
          lineups: { include: { player: { select: { fullName: true, slug: true, jerseyNumber: true, published: true } } } },
          gallery: { where: { published: true }, include: { media: { where: { published: true }, orderBy: { order: "asc" } } } },
        },
      }),
    null,
  ),
);

export const getVenues = cache(() => safe(() => db.venue.findMany({ where: { active: true }, orderBy: { name: "asc" } }), []));
export const getVenue = cache((slug: string) =>
  safe(() => db.venue.findFirst({ where: { slug, active: true }, include: { matches: { where: { published: true }, orderBy: { kickoff: "desc" }, take: 12, include: matchInclude } } }), null),
);

export const getNews = cache((opts: { take?: number; category?: string } = {}) =>
  safe(
    () =>
      db.newsArticle.findMany({
        where: { published: true, publishedAt: { lte: new Date() }, ...(opts.category ? { category: { slug: opts.category } } : {}) },
        orderBy: [{ publishedAt: "desc" }],
        include: { category: { select: { name: true, slug: true } } },
        take: opts.take ?? 24,
      }),
    [],
  ),
);
export const getArticle = cache((slug: string) =>
  safe(
    () =>
      db.newsArticle.findFirst({
        where: { slug, published: true, publishedAt: { lte: new Date() } },
        include: { category: { select: { name: true, slug: true } }, author: { select: { name: true } } },
      }),
    null,
  ),
);
export const getNewsCategories = cache(() => safe(() => db.newsCategory.findMany({ orderBy: { name: "asc" } }), []));

export const getGalleries = cache(() =>
  safe(() => db.gallery.findMany({ where: { published: true }, orderBy: { createdAt: "desc" }, include: { media: { where: { published: true }, orderBy: { order: "asc" } } } }), []),
);

export const getAchievements = cache(() => safe(() => db.achievement.findMany({ where: { published: true }, orderBy: { order: "asc" }, take: 12 }), []));
export const getTimeline = cache(() => safe(() => db.timelineItem.findMany({ where: { published: true }, orderBy: [{ order: "asc" }, { sortDate: "asc" }] }), []));

export const getLevels = cache(() => safe(() => db.membershipLevel.findMany({ where: { active: true }, orderBy: { order: "asc" } }), []));
export const getPackages = cache(() => safe(() => db.sponsorshipPackage.findMany({ where: { active: true }, orderBy: { order: "asc" } }), []));
export const getSponsors = cache(() => safe(() => db.sponsor.findMany({ where: { visible: true }, include: { package: { select: { name: true } } }, orderBy: [{ isCurrent: "desc" }, { order: "asc" }] }), []));
export const getSupporters = cache(() => safe(() => db.supporterRecognition.findMany({ where: { visible: true }, orderBy: [{ featured: "desc" }, { order: "asc" }] }), []));

/** Campaigns with progress from VERIFIED donations only. */
export const getCampaigns = cache(async () => {
  const campaigns = await safe(() => db.fundraisingCampaign.findMany({ where: { published: true }, orderBy: { createdAt: "desc" } }), []);
  const sums = await safe(
    () => db.donation.groupBy({ by: ["campaignId"], where: { status: "VERIFIED", campaignId: { in: campaigns.map((c) => c.id) } }, _sum: { amount: true } }),
    [],
  );
  return campaigns.map((c) => ({ ...c, raised: sums.find((s) => s.campaignId === c.id)?._sum.amount ?? 0 }));
});

export const getCampaign = cache(async (slug: string) => {
  const c = await safe(() => db.fundraisingCampaign.findFirst({ where: { slug, published: true }, include: { updates: { orderBy: { createdAt: "desc" } } } }), null);
  if (!c) return null;
  const agg = await safe(() => db.donation.aggregate({ where: { campaignId: c.id, status: "VERIFIED" }, _sum: { amount: true }, _count: true }), null);
  const supporters = await safe(
    () => db.donation.findMany({ where: { campaignId: c.id, status: "VERIFIED", anonymous: false, donorName: { not: null } }, select: { donorName: true }, orderBy: { verifiedAt: "desc" }, take: 30 }),
    [],
  );
  return { ...c, raised: agg?._sum.amount ?? 0, donorCount: agg?._count ?? 0, supporters };
});
