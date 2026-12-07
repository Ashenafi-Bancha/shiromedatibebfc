/* Seed: only structural data the brief asks for.
 * No players, match results, sponsors, donations or payments are created.
 * Copy marked TODO is brand-appropriate draft text to be confirmed by the club. */
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { SETTINGS_AM, TEAM_INTRO_AM } from "./amharic-content";

const db = new PrismaClient();

async function main() {
  // ── Site settings (TODO: confirm all copy with the club) ──
  await db.siteSettings.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      // Supplied by the club (a TikTok search for the club; swap for the profile link once confirmed).
      tiktok: "https://www.tiktok.com/search?q=shiro%20meda%20tibeb%20fc",
      // The club's phone, WhatsApp and telebirr share one number (confirmed by the club).
      phone: "0941 284 797",
      heroIntro:
        "A community football club and academy from Shiromeda, Addis Ababa, raising players from their first touch at U7 to the Main Team in the Addis Ababa League.",
      introText:
        "Shiromeda Tibeb FC was founded in 2004 E.C. in the neighbourhood that gave it its name. Tibeb is the hand-woven border of Ethiopian cloth: many threads, one pattern. That is how we build footballers and a community: patiently, row by row, together.",
      history:
        "Founded in 2004 E.C., Shiromeda Tibeb FC grew from a neighbourhood team into a club with six development categories, from U7 to a Main Team competing in the Addis Ababa League, and a supporter community of more than a thousand people.",
      mission:
        "To develop young footballers with skill, discipline and character, and to give every child in our community a real pathway in the game.",
      vision:
        "To be one of Addis Ababa's most respected football clubs and academies: a place known for producing players for the Ethiopian Premier League and national teams, and for the community that stands behind them.",
      mottoAmharic: "በጥሩ ባህሪ የታነጸ፣ ፈጣሪውን የሚፈራ፣ ቤተሰቡን የሚያከብር ጥበበኛ ኢትዮጵያዊ ትውልድ እናፈራለን።",
      motto: "We raise a wise Ethiopian generation, shaped by good character, reverent before its Creator and devoted to its family.",
      coreValues: ["Discipline", "Development", "Community", "Ambition", "Excellence", "Respect"],
      philosophy:
        "Players first, results second. We teach the game through the ball, build habits before tactics, and move players up the pathway when they are ready, not when it is convenient.",
      objectives: [
        "Develop young football talent across six age categories",
        "Create opportunities for players to progress to higher levels",
        "Compete with ambition in the Addis Ababa League",
        "Grow and recognise a strong supporter community",
        "Build lasting partnerships with sponsors and institutions",
        "Raise funds transparently for equipment, travel and facilities",
      ],
      communityImpact:
        "Hundreds of young people train with the club each season. Football gives them structure, friendship and mentors, and gives families a club to belong to.",
      ambitions:
        "Promotion-level competitiveness for the Main Team, a stronger academy structure with qualified coaches at every level, and better training facilities for the next generation.",
      supporterCount: 1000,
      supporterCountConfirmed: false,
      address: "Shiromeda, Addis Ababa, Ethiopia",
      paymentInstructions:
        "When you transfer, write your full name as the reason or remark so we can match your payment quickly.",
      ...SETTINGS_AM,
      seoTitle: "Shiromeda Tibeb FC — Official Club Website",
      seoDescription:
        "Official home of Shiromeda Tibeb FC, an Addis Ababa football club and academy founded in 2004 E.C. Teams from U7 to the Main Team, match centre, news, membership and sponsorship.",
    },
  });

  // ── Homepage sections (admins can reorder/disable) ──
  const sections = [
    ["hero", "Hero"],
    ["intro", "Club introduction"],
    ["pathway", "Development pathway"],
    ["mainTeam", "Main team spotlight"],
    ["players", "Featured players"],
    ["stories", "Success stories"],
    ["matches", "Match centre"],
    ["news", "Latest news"],
    ["achievements", "Achievements"],
    ["community", "Fan community"],
    ["support", "Sponsorship & fundraising"],
    ["sponsors", "Sponsors & supporters"],
    ["highlights", "Photo highlights"],
    ["contact", "Contact & social"],
  ];
  for (const [i, [key, label]] of sections.entries()) {
    await db.homeSection.upsert({ where: { key }, update: {}, create: { key, label, order: i } });
  }

  // ── Teams ──
  const teams = [
    {
      slug: "u7",
      name: "U7",
      ageCategory: "Under 7",
      photoUrl: "/images/u7-flex.webp",
      intro: "Where it starts. Fun, first touches and a love for the ball, in small-sided games built around play.",
    },
    {
      slug: "u10",
      name: "U10",
      ageCategory: "Under 10",
      photoUrl: "/images/teams/u10/u10-05.webp",
      intro: "Technique becomes habit. Dribbling, passing and receiving, with every player getting time on the ball.",
    },
    {
      slug: "u13",
      name: "U13",
      ageCategory: "Under 13",
      photoUrl: "/images/teams/u13/u13-01.webp",
      intro: "Learning the game together: positions, decisions and the first real competitive football.",
    },
    {
      slug: "u15",
      name: "U15",
      ageCategory: "Under 15",
      photoUrl: "/images/teams/u15/u15-01.webp",
      intro: "Tactical understanding, physical development and the discipline of a match week.",
    },
    {
      slug: "u17",
      name: "U17",
      ageCategory: "Under 17",
      photoUrl: "/images/teams/u17/u17-01.webp",
      intro: "The bridge to senior football. Players are prepared for the Main Team and for clubs at the next level.",
    },
    {
      slug: "main-team",
      name: "Main Team",
      ageCategory: "Senior",
      photoUrl: "/images/teams/main-team/main-team-01.webp",
      competition: "Addis Ababa League",
      isMainTeam: true,
      intro: "The club's senior side, currently competing in the Addis Ababa League, and the destination of the pathway.",
    },
  ];
  for (const [i, t] of teams.entries()) {
    await db.team.upsert({ where: { slug: t.slug }, update: {}, create: { ...t, introAm: TEAM_INTRO_AM[t.slug] ?? "", order: i } });
  }

  // ── Venues ──
  const venues = [
    { slug: "abebe-bikila-stadium", name: "Abebe Bikila Stadium", location: "Addis Ababa" },
    { slug: "aau-fbe-campus-stadium", name: "AAU FBE Campus Stadium", location: "Addis Ababa University, FBE Campus, Addis Ababa" },
    { slug: "jano-meda-stadium", name: "Jano Meda Stadium", location: "Addis Ababa" },
  ];
  for (const v of venues) {
    await db.venue.upsert({
      where: { slug: v.slug },
      update: {},
      create: {
        ...v,
        mapUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(v.name + " Addis Ababa")}`,
      },
    });
  }

  await db.competition.upsert({
    where: { slug: "addis-ababa-league" },
    update: {},
    create: { slug: "addis-ababa-league", name: "Addis Ababa League" },
  });

  // ── Sample membership levels (clearly flagged; fees TODO: confirm with club) ──
  const levels = [
    {
      slug: "community",
      name: "Community Member",
      fee: 300,
      color: "#86C23A",
      description: "Be counted. Join the official supporter community and carry the club's ID.",
      benefits: ["Digital membership ID", "Club announcements", "Member-only community updates"],
    },
    {
      slug: "silver",
      name: "Silver Member",
      fee: 1000,
      color: "#C9D3D8",
      description: "Back the academy with a stronger yearly contribution.",
      benefits: ["Everything in Community", "Name on the supporters' wall (optional)", "Priority at club events"],
    },
    {
      slug: "gold",
      name: "Gold Member",
      fee: 2500,
      color: "#FCEE2E",
      description: "For supporters who want to make a real difference to the season.",
      benefits: ["Everything in Silver", "Invitations to end-of-season events", "Recognition in club communications"],
    },
    {
      slug: "patron",
      name: "Patron / VIP",
      fee: 10000,
      color: "#1CB6DE",
      description: "Patrons carry the club. A contribution that funds equipment, travel and coaching.",
      benefits: ["Everything in Gold", "Patron recognition", "Meet the Main Team and coaching staff"],
    },
  ];
  for (const [i, l] of levels.entries()) {
    await db.membershipLevel.upsert({
      where: { slug: l.slug },
      update: {},
      create: { ...l, order: i, isSample: true, durationMonths: 12, renewalNote: "Renew yearly with the same contribution." },
    });
  }

  // ── Sponsorship packages (names configurable; samples) ──
  const packages = [
    ["community-partner", "Community Partner", "Local businesses and individuals supporting grassroots football."],
    ["development-partner", "Development Partner", "Fund a specific age group, coach education or equipment."],
    ["official-partner", "Official Partner", "Season-long partnership with matchday and digital visibility."],
    ["major-sponsor", "Major Sponsor", "The club's principal partner, with kit and naming visibility."],
    ["custom", "Custom Sponsorship", "Tell us what you have in mind and we will shape it together."],
  ] as const;
  for (const [i, [slug, name, description]] of packages.entries()) {
    await db.sponsorshipPackage.upsert({ where: { slug }, update: {}, create: { slug, name, description, order: i } });
  }

  // ── News categories ──
  const cats = [
    "Club announcements",
    "Match reports",
    "Tournament updates",
    "Player news",
    "Team news",
    "Training updates",
    "Achievements",
    "Community",
    "Sponsorship",
    "Events",
    "Success stories",
  ];
  for (const name of cats) {
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    await db.newsCategory.upsert({ where: { slug }, update: {}, create: { slug, name } });
  }

  // ── Supporters the club thanks publicly (supplied by the club; descriptions from public sources) ──
  const supporters = [
    {
      name: "Abel Birhanu",
      type: "individual",
      logoUrl: "/images/supporters/abel-birhanu.webp",
      website: "https://www.youtube.com/@abelbirhanu1",
      description:
        "Abel Birhanu (የወይኗ ልጅ) is one of Ethiopia's best-known YouTubers, followed by well over a million people, and the author of የዩትዩብ ሚስጥሮች, a guide for young creators. Thank you for standing with Shiromeda Tibeb FC.",
    },
    {
      name: "World Vision",
      type: "organization",
      logoUrl: "/images/supporters/world-vision.webp",
      website: "https://www.wvi.org/ethiopia",
      description:
        "A child-focused humanitarian organisation that has served Ethiopia since 1971, working with communities on nutrition, clean water, education and child protection. Thank you for investing in the children of our community.",
    },
    {
      name: "Athletes in Action",
      type: "organization",
      logoUrl: "/images/supporters/athletes-in-action.webp",
      website: "https://athletesinaction.org",
      description:
        "A Cru ministry that uses sport to build character, life skills and faith in athletes, with a growing sports-chaplaincy network in Ethiopia. Thank you for helping us shape players of good character.",
    },
    {
      name: "Sport – The Bridge",
      type: "organization",
      logoUrl: "/images/supporters/sport-the-bridge.webp",
      website: null,
      description:
        "An Ethiopian NGO, founded in 2004 and supported by the FIFA Foundation, that uses football to help street children return to their families and to school. Thank you for sharing our belief in what football can do for young lives.",
    },
    {
      name: "Temsalet Kitchen",
      type: "business",
      logoUrl: "/images/supporters/temsalet-kitchen.webp",
      website: "https://temsaletkitchen.com",
      description:
        "A social-enterprise restaurant in Sarbet, Addis Ababa, that trains and employs women in need. Its name, ተምሳሌት, means \"exemplary\" in Amharic. Thank you for supporting the club.",
    },
    {
      name: "መልዕክተኛው",
      type: "individual",
      logoUrl: "/images/supporters/melektegnaw.webp",
      website: null,
      // TODO: confirm with client — a short description and a channel / social link.
      description: "A friend of the club who stood with Shiromeda Tibeb FC. Thank you for your support.",
    },
  ];
  for (const [i, sp] of supporters.entries()) {
    const existing = await db.supporterRecognition.findFirst({ where: { name: sp.name } });
    if (!existing) await db.supporterRecognition.create({ data: { ...sp, order: i, featured: true, visible: true } });
  }

  // ── First super admin ──
  const email = process.env.SEED_ADMIN_EMAIL;
  const password = process.env.SEED_ADMIN_PASSWORD;
  if (email && password) {
    await db.user.upsert({
      where: { email: email.toLowerCase() },
      update: {},
      create: {
        email: email.toLowerCase(),
        name: "Club Super Admin",
        role: "SUPER_ADMIN",
        passwordHash: await bcrypt.hash(password, 12),
      },
    });
    console.log("Super admin ready:", email);
  }
  console.log("Seed complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
