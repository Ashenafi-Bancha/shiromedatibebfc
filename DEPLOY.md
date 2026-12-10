# Deploying Shiromeda Tibeb FC

A step-by-step launch guide. It covers AletCloud, but the steps are the same on any host that runs Node.js 20+ and PostgreSQL 14+.

## 1. Choose where it runs

| | App Hosting + managed database | VPS (a server you control) |
|---|---|---|
| Upload storage | **Needs a code change first:** App Hosting deletes files written at runtime on every deploy, so receipts and member photos must go to an S3 bucket | Works as it is (files stay on the server's disk) |
| Database backups | Included on the Pro database plan and up | Run `scripts/backup.sh` daily (see section 5) |
| Upkeep | AletCloud handles the server | You install and update Node, Postgres and security patches |

Don't use a database plan without backups for real members and payment records.

## 2. Environment variables

Set these on the host. Never commit them to Git.

| Name | Value |
|---|---|
| `DATABASE_URL` | The Postgres connection string from the host |
| `NEXT_PUBLIC_SITE_URL` | The real address, for example `https://shiromedatibebfc.com`, with no trailing slash. Used in member QR codes, the sitemap and link previews. It is read at build time, so rebuild after changing it |
| `SEED_ADMIN_EMAIL` | The first super admin's email |
| `SEED_ADMIN_PASSWORD` | A long, unique password (16+ characters). Change it again after the first sign-in |
| `UPLOAD_DIR` | VPS only: a folder outside the project, for example `/srv/stfc-uploads`, so redeploying never touches it |

## 3. First deploy

```
npm ci
npm run db:deploy        # creates every table from prisma/migrations
npm run db:seed          # settings, teams, venues, sample levels and the first super admin
npm run build
npm run start            # serves on port 3000 (use -p to change)
```

On App Hosting the build and start commands are detected automatically (`npm run build` / `npm start`). Run `npm run db:deploy` and `npm run db:seed` once against the production database, for example from your own computer with `DATABASE_URL` set to the production connection string.

The seed is safe to run again: it only creates what is missing and never overwrites what the club has edited.

**VPS: put a web server in front.** Run the app on a local port and let Nginx (or Caddy) handle HTTPS and pass requests to it. The rate limits on sign-in and the forms count requests per visitor, so the web server must tell the app the visitor's real address. With Nginx:

```
location / {
    proxy_pass http://127.0.0.1:3000;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
    client_max_body_size 10m;   # uploads go up to 8 MB
}
```

Keep port 3000 closed to the internet (firewall), so every request goes through Nginx.

## 4. After the site is up

1. Point the domain to the host and check that HTTPS works.
2. Sign in at `/admin/login`, change the super admin password, and create a separate account for each staff member with the right role.
3. In **Admin → Settings**, check the payment accounts (CBE, telebirr), payment instructions, contacts and social links.
4. In **Admin → Content → Membership levels**, confirm the fees and untick "Sample" on each level.
5. Do one real test: register a member, submit a payment, approve it in the admin and open the ID card. Then delete the test member.
6. Submit `https://<your-domain>/sitemap.xml` in Google Search Console.

## 5. Backups (VPS)

`scripts/backup.sh` saves a compressed database dump and an archive of the uploads to `./backups` (or `BACKUP_DIR`), and deletes backups older than 14 days (`BACKUP_KEEP`).

```
npm run backup
```

Run it every night with cron (`crontab -e`):

```
30 2 * * * cd /srv/shiromeda-tibeb-fc && bash scripts/backup.sh >> /var/log/stfc-backup.log 2>&1
```

Also copy the backups off the server regularly (to another machine or a storage bucket). A backup kept only on the same server is lost with the server.

Restore:

```
gunzip -c backups/db-YYYYMMDD-HHMM.sql.gz | psql "$DATABASE_URL"
tar -xzf backups/uploads-YYYYMMDD-HHMM.tar.gz -C "$(dirname "$UPLOAD_DIR")"
```

Test a restore once before launch, into a spare database.

## 6. Updating the site later

```
git pull
npm ci
npm run db:deploy        # applies any new migrations; never deletes data on its own
npm run build
# then restart the app
```

To change the database: edit `prisma/schema.prisma`, run `npm run db:migrate -- --name what-changed` locally, and commit the new folder in `prisma/migrations`. Don't use `prisma db push` against production.
