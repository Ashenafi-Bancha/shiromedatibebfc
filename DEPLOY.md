# Deploying Shiromeda Tibeb FC

A step-by-step launch guide for **AletCloud App Hosting** with an AletCloud managed PostgreSQL database and AletCloud Object Storage for uploads. (Running on your own server instead is covered at the end.)

## 1. Create the three services

1. **Database:** a managed PostgreSQL database. Pick a plan **with automatic backups** (Pro or higher): it will hold real members and payment records. Copy its connection string.
2. **Object Storage:** create a bucket, for example `stfc-uploads`, and set it to **private**. Create an access key for that bucket. App Hosting has no permanent disk, so every upload (payment receipts, member photos, images added in the admin) is kept here. The bucket stays private: the site reads it with its own key and only shows each file to people allowed to see it.
3. **App Hosting:** a new Node.js app connected to the GitHub repository `Ashenafi-Bancha/shiromedatibebfc`, branch `main`.

## 2. Environment variables

Set these in the App Hosting settings. Never commit them to Git.

| Name | Value |
|---|---|
| `DATABASE_URL` | The database connection string from step 1 |
| `NEXT_PUBLIC_SITE_URL` | The real address, for example `https://shiromedatibebfc.com`, with no trailing slash. Used in member QR codes, the sitemap and link previews. It is read at build time, so redeploy after changing it |
| `S3_ENDPOINT` | `https://s3.aletcloud.com` |
| `S3_REGION` | `et-addis-1` |
| `S3_BUCKET` | The bucket name from step 1 |
| `S3_ACCESS_KEY_ID` | The bucket's access key |
| `S3_SECRET_ACCESS_KEY` | The bucket's secret key |
| `SEED_ADMIN_EMAIL` | The first super admin's email |
| `SEED_ADMIN_PASSWORD` | A long, unique password (16+ characters). Change it again after the first sign-in |

If `S3_BUCKET` is empty the site saves uploads to its own disk, which App Hosting wipes on every deploy, so check it is set.

## 3. First deploy

Build and start commands:

| | Command |
|---|---|
| Install | `npm ci` |
| Build | `npm run db:deploy && npm run build` |
| Start | `npm start` |

`npm run db:deploy` creates the tables on the first deploy and applies any later database changes on each deploy. It never deletes data on its own.

Then fill the database once with the club's starting data (settings, teams, venues, sample membership levels and the first super admin):

```
npx prisma db seed
```

Run it from the App Hosting console, or from your own computer with `DATABASE_URL` set to the production connection string. It is safe to run again: it only creates what is missing and never overwrites what the club has edited.

## 4. After the site is up

1. Add the domain in App Hosting, point the domain's DNS to it, and check that HTTPS works.
2. Sign in at `/admin/login`, change the super admin password, and create a separate account for each staff member with the right role.
3. In **Admin → Settings**, check the payment accounts (CBE, telebirr), payment instructions, contacts and social links.
4. In **Admin → Content → Membership levels**, confirm the fees and untick "Sample" on each level.
5. Do one real test: register a member with a photo, submit a payment with a receipt, approve it in the admin and open the ID card. This also proves uploads reach the bucket. Then delete the test member.
6. Submit `https://<your-domain>/sitemap.xml` in Google Search Console.
7. Backups: confirm automatic backups are on for the database, and turn on **versioning** for the bucket so a deleted or overwritten upload can be recovered. Test restoring the database once, into a spare database.

## 5. Updating the site later

Push to GitHub and redeploy in App Hosting. If the build command includes `npm run db:deploy` (section 3), new database changes are applied automatically; it never deletes data on its own.

To change the database: edit `prisma/schema.prisma`, run `npm run db:migrate -- --name what-changed` locally, and commit the new folder in `prisma/migrations`. Don't use `prisma db push` against production.

## Appendix: running on your own server (VPS)

Not the chosen setup, kept for reference. On a VPS, leave `S3_BUCKET` empty and set `UPLOAD_DIR` to a folder outside the project (for example `/srv/stfc-uploads`) so redeploying never touches it. Run `npm ci`, `npm run db:deploy`, `npx prisma db seed`, `npm run build`, `npm start`.

Put Nginx in front for HTTPS. The sign-in and form rate limits count requests per visitor, so Nginx must pass the visitor's real address:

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

Keep port 3000 closed to the internet. Back up nightly with `scripts/backup.sh` (database dump plus uploads, 14 days kept) from cron, and copy the backups off the server.
