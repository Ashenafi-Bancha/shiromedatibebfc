#!/usr/bin/env bash
# Backs up the database and the private uploads (receipts, member photos).
#
# Usage (on the server, from the project folder):
#   npm run backup                 # or: bash scripts/backup.sh
# Daily, with cron (crontab -e):
#   30 2 * * * cd /srv/shiromeda-tibeb-fc && bash scripts/backup.sh >> /var/log/stfc-backup.log 2>&1
#
# Settings (read from the environment or .env):
#   DATABASE_URL    the Postgres connection string (required)
#   UPLOAD_DIR      upload folder, default ./storage/uploads
#   BACKUP_DIR      where backups go, default ./backups (copy this folder off the server too)
#   BACKUP_KEEP     days of backups to keep, default 14
#
# Restore the database:   gunzip -c backups/db-YYYYMMDD-HHMM.sql.gz | psql "$DATABASE_URL"
# Restore the uploads:    tar -xzf backups/uploads-YYYYMMDD-HHMM.tar.gz -C storage
set -euo pipefail

cd "$(dirname "$0")/.."
if [ -z "${DATABASE_URL:-}" ] && [ -f .env ]; then
  set -a; . ./.env; set +a
fi
: "${DATABASE_URL:?DATABASE_URL is not set}"

UPLOAD_DIR="${UPLOAD_DIR:-./storage/uploads}"
BACKUP_DIR="${BACKUP_DIR:-./backups}"
KEEP="${BACKUP_KEEP:-14}"
STAMP="$(date +%Y%m%d-%H%M)"
mkdir -p "$BACKUP_DIR"
chmod 700 "$BACKUP_DIR"

# pg_dump does not understand Prisma's ?schema= parameter.
PG_URL="${DATABASE_URL%%\?*}"

echo "[$(date -Is)] Backing up database..."
pg_dump --no-owner --no-privileges "$PG_URL" | gzip -9 > "$BACKUP_DIR/db-$STAMP.sql.gz.part"
mv "$BACKUP_DIR/db-$STAMP.sql.gz.part" "$BACKUP_DIR/db-$STAMP.sql.gz"

if [ -d "$UPLOAD_DIR" ]; then
  echo "[$(date -Is)] Backing up uploads..."
  tar -czf "$BACKUP_DIR/uploads-$STAMP.tar.gz" -C "$(dirname "$UPLOAD_DIR")" "$(basename "$UPLOAD_DIR")"
fi

echo "[$(date -Is)] Removing backups older than $KEEP days..."
find "$BACKUP_DIR" -maxdepth 1 -type f \( -name 'db-*.sql.gz' -o -name 'uploads-*.tar.gz' \) -mtime +"$KEEP" -delete

echo "[$(date -Is)] Done:"
ls -lh "$BACKUP_DIR" | tail -n 4
