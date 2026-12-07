# Shiromeda Tibeb FC — Design Plan

Source of truth: `prompt/prompt.md` (a Word document, extracted to text). This plan turns it into an art direction and a build.

## 1. Brand read

- **Name:** *Tibeb* (ጥበብ) is the hand-woven border pattern on Ethiopian cloth. The crest shows a weaver at a loom, a shield in sky-blue/green/yellow, and a diamond tibeb lattice at the base. The club is literally named after craft and weaving.
- **Personality:** grassroots, proud, cultural, youthful, ambitious. Serious football club, not a business template.
- **Concept line:** *"Woven in Shiromeda."* Players are threads; the academy is the loom; every age group (U7 → Main Team) is a row in the pattern.

## 2. Palette (sampled from `images/logo.jpg`)

| Token | Hex | Use |
|---|---|---|
| `--tibeb-yellow` | `#FCEE2E` | Primary accent, CTAs, highlights (crest field) |
| `--tibeb-sky` | `#1CB6DE` | Secondary, links, the shield rim, kit colour |
| `--tibeb-green` | `#86C23A` | Tertiary, success states, pitch |
| `--ink` | `#080B09` | Dark cinematic surface (default) |
| `--ink-2` | `#0F1512` | Raised dark surface |
| `--ink-3` | `#18201B` | Borders/cards on dark |
| `--chalk` | `#F4F2EA` | Light editorial surface (warm cotton) |
| `--chalk-2` | `#E9E6DA` | Light raised |
| `--weave` | `#121A15` | Text on light |

Default theme: **dark** (cinematic, stadium-at-dusk) with **light "cotton" sections** for long reading (about, news, forms). Yellow is never a background for body text; it is used sparingly on dark so it glows.

## 3. Typography

- **Display:** *Barlow Condensed* (bold, condensed, open and readable): uppercase headings with a little line spacing so multi-line titles never crowd. Long sentences (mission, vision, guiding words) use the body font in sentence case instead.
- **Body/UI:** *Instrument Sans* — clean, modern, readable.
- **Ge'ez accents:** *Noto Sans Ethiopic* for ሽሮሜዳ ጥበብ / ባለ ታሪክ words used as cultural texture.
- **Data:** *JetBrains Mono* for kickoff times, numbers and labels.

## 4. Layout by section (homepage)

1. **Loader** — the tibeb diamond weaves itself (SVG stroke), then the crest fades in. Under 1.6s, once per session.
2. **Hero** — full-bleed dark. Left: split-text headline *"Developing Talent. Building Futures. Inspiring Football."* (editable from admin). Right/behind: **3D Woven Shield** (R3F). CTAs: Explore the Club / Join the Community / Support the Club. Marquee of age groups at the base.
3. **Intro** — light cotton band, asymmetric: oversized "Since 2004 E.C." with the crest; image reveal of `academy-trio`.
4. **Pathway** — sticky horizontal scroll: U7 → U10 → U13 → U15 → U17 → Main Team, each a woven "row" card with a photo.
5. **Main Team spotlight** — cinematic full-bleed photo (`main-team-official`) with Addis Ababa League panel.
6. **Featured players** — tilt cards (only published players from the DB; empty state otherwise).
7. **Success stories** — dark editorial, large parallax portrait (`alumni-gullele`), quote, CTA.
8. **Match centre strip** — upcoming fixtures + latest results (DB; empty states).
9. **News** — bento grid of latest articles (DB).
10. **Community** — counter *1,000+ supporters* (club-provided, flagged to confirm), membership tiers, CTA.
11. **Sponsorship + Support** — split panel: Become a Partner / Active campaigns with progress from *verified* donations only.
12. **Sponsors & supporters** — logo marquee (DB; empty state invites partners).
13. **Highlights** — horizontal drag gallery of photos.
14. **Contact + socials**, footer with the woven border.

Homepage sections are driven by a `HomeSection` table (key, order, enabled) so admins can reorder/disable them.

## 5. Image map

| File (renamed WebP) | Source | Placement |
|---|---|---|
| `academy-trio` | academy-players.png | Intro, Pathway U10, OG image |
| `main-team-official` | 21-41-59 | Main team spotlight, Teams index |
| `main-team-walkout` | 21-41-54 | Main team page hero, Match centre |
| `match-action` | 21-40-00 | Match centre hero |
| `squad-lineup` | 21-39-20 | U17 / About |
| `coin-toss` | 21-39-52 | Matches |
| `officials-captains` | 21-40-06 | Venues / Matches |
| `medal-day` | 21-40-21 | Achievements, success |
| `recognition` | 21-40-30 | Supporters appreciation |
| `alumni-gullele` | 21-41-38 | Success stories feature |
| `alumni-visit` | 15-36-10 | Success stories |
| `youth-ball-1/2/3` | 21-40-42/49/54 | Pathway U7–U13 |
| `u7-flex` | 21-41-00 | Pathway U7, membership |
| `coach-1`, `coach-2` | 21-41-05/12 | Staff, Pathway |
| `youth-group` | 21-41-28 | Community, U15 |
| *(excluded)* | 21-40-36 | Phone screenshot with UI chrome; not professional enough |

Children's photos are used without names (safeguarding).

## 6. 3D concept — "The Woven Shield"

- An `InstancedMesh` of ~400 bevelled diamond frames laid out in the tibeb lattice and masked to the crest's shield outline, in sky/green/yellow.
- A low-poly ball (icosahedron, flat-shaded, chalk + ink) floats at the shield's centre like the crest's footballs.
- **Mouse:** scene tilts toward the pointer; a ripple travels through the tiles near the cursor.
- **Scroll:** tiles lift off the plane along z (the cloth "unweaves"), the camera dollies back and rolls, and the shield dissolves into a flowing ribbon by the end of the hero.
- Lighting: warm key (yellow), cool rim (sky), environment preset "city", ACES tone mapping.
- **Performance:** dynamic import (`ssr:false`), `dpr={[1, 1.75]}`, `frameloop` paused via IntersectionObserver when off-screen, tile count halved on mobile, static SVG crest for `prefers-reduced-motion`, low-memory devices and no-WebGL.

## 7. Motion system

- One easing everywhere: `cubic-bezier(0.22, 1, 0.36, 1)` (`--ease-out`). Durations: 0.2s (micro), 0.6s (UI), 1.1s (reveals).
- Lenis smooth scroll wired to GSAP ScrollTrigger.
- Split-text headline reveals (by word/line), clip-path image reveals, magnetic buttons with fill wipe, animated underlines, counters, scroll progress bar, hide-on-scroll blurred nav, custom cursor with "View"/"Drag" labels (fine pointers only), route transitions (woven curtain wipe).
- `prefers-reduced-motion`: no Lenis, no 3D camera moves, reveals become fades.

## 8. Platform (from the brief)

Next.js 15 App Router + TypeScript + Tailwind v4 + Prisma + PostgreSQL. Custom session auth (bcrypt, hashed DB session tokens, httpOnly cookies), RBAC with granular permissions, zod validation, rate limiting, audit log, private receipt storage. Public site, member portal, admin dashboard. No fabricated players, results, sponsors, donations or stats: everything shown comes from the database, with designed empty states.
