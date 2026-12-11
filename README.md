# Shiromeda Tibeb FC — official club platform

A public club website with a full-bleed team-photo hero, plus fan membership with digital QR IDs, a member portal and a role-based admin dashboard.
The art direction is in `DESIGN_PLAN.md`. The brief is `prompt/prompt.md` (actually a Word .doc file).

**Stack:** Next.js 15 (App Router) with TypeScript and Tailwind v4. PostgreSQL with Prisma. GSAP ScrollTrigger, Framer Motion and Lenis for motion.

## Run locally
```
npm install
docker compose up -d db      # Postgres 16 on localhost:5446
npm run db:deploy           # create tables from prisma/migrations
npm run db:seed              # teams, venues, sample levels, first super admin from .env
npm run dev                  # http://localhost:3000
```
Production: `npm run build && npm run start`. The full launch guide (hosting, environment variables, backups, updates) is in `DEPLOY.md`.

The first super admin account comes from `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` in `.env`. **Change both before any real deployment.** Staff sign in at `/admin/login`.

## What's included
- **Public site:**
  - Pages: home (14 sections, reorderable in the admin), about/timeline, teams, players (with filters; youth profiles are noindex and use privacy flags), success stories, staff, match centre with venues, news, media, membership, sponsorship, fundraising, supporters and contact.
  - Experience: full-screen Main Team photo hero with a slow push-in, custom cursor, magnetic buttons, split-text reveals and route curtains. Reduced motion is respected throughout.
- **Membership:**
  - Registration, then manual payment submission (receipt upload stored privately), then staff verification, then approval.
  - On approval the member gets a number `STFC-YYYY-00001` and a downloadable SVG ID with a QR code pointing to `/verify/<random token>`. Reissuing the ID invalidates the old QR code.
  - Member portal at `/account`.
- **Admin (`/admin`):**
  - Seven staff roles with granular permissions. Team managers are limited to their own teams.
  - Overview showing pending work and launch warnings.
  - Members (filters and CSV export), payment verification, donations (CSV export), sponsorship inquiries (status, assignee, notes) and the contact inbox.
  - A CRUD editor for every content type (teams, players, stats, stories, staff, matches, events, line-ups, venues, news, media, levels, packages, sponsors, campaigns…), plus settings, staff accounts, notifications and the audit log.
- **Security:**
  - bcrypt passwords; session tokens stored hashed in httpOnly cookies.
  - Zod validation on every server action.
  - Rate limits and a honeypot field on public forms.
  - Uploads checked by magic bytes; private files are served only to the owner or authorised staff.
  - CSV formula-injection guard and security headers.
- **SEO:** metadata, OG image, `sitemap.xml`, `robots.txt`, and JSON-LD (SportsOrganization, SportsEvent, NewsArticle).

## Data rule
Nothing is invented. There are no players, results, sponsors, donations or staff in the seed; the site shows designed empty states until the club adds real data in the admin.

## TODO: confirm with client
- **Copy:** all draft copy in `prisma/seed.ts` (mission, vision, team intros).
- **Money and figures:** the sample membership fees and benefits (flagged "Sample" in the admin), the payment account details (Settings → Payment instructions), and the 1,000+ supporter figure.
- **Dates and links:** the `foundingDate` in the homepage JSON-LD and the social media links.
- **Before going live:**
  - Set `NEXT_PUBLIC_SITE_URL` and a strong admin password.
  - Configure `SMTP_URL` if email notifications are wanted (in-app notifications work now).
  - Hosting is AletCloud App Hosting: uploads go to an AletCloud Object Storage bucket (`S3_*` settings), and the managed database needs automatic backups on. See `DEPLOY.md`.
- **Privacy & membership terms:** the wording on `/privacy` describes what the platform does today; the club should approve it and decide a refund policy.
