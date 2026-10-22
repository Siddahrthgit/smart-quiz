#!/usr/bin/env bash
set -Eeuo pipefail
umask 077

# Run from the deployment directory containing docker-compose.yml.
# Archives persistent app data and uploaded files from the running app.
# Local backups alone do not protect against loss of the VPS or its disk.

COMPOSE_FILE="${COMPOSE_FILE:-docker-compose.yml}"
BACKUP_DIR="${BACKUP_DIR:-./backups}"
RETENTION_DAYS="${RETENTION_DAYS:-14}"
SERVICE="${SERVICE:-app}"

command -v docker >/dev/null 2>&1 || { echo "ERROR: docker is required" >&2; exit 1; }
[[ -f "$COMPOSE_FILE" ]] || { echo "ERROR: compose file not found: $COMPOSE_FILE" >&2; exit 1; }
[[ "$RETENTION_DAYS" =~ ^[0-9]+$ ]] || { echo "ERROR: RETENTION_DAYS must be an integer" >&2; exit 1; }

mkdir -p "$BACKUP_DIR"
chmod 700 "$BACKUP_DIR"
stamp="$(date -u +%Y%m%dT%H%M%SZ)"
archive="$BACKUP_DIR/iia-data-$stamp.tar.gz"
tmp="$archive.tmp"
cleanup() { rm -f "$tmp"; }
trap cleanup EXIT

if ! docker compose -f "$COMPOSE_FILE" ps --status running --services | grep -Fxq "$SERVICE"; then
  echo "ERROR: service '$SERVICE' is not running; refusing to create an empty backup" >&2
  exit 1
fi

docker compose -f "$COMPOSE_FILE" exec -T "$SERVICE" sh -lc 'tar -czf - -C /app data uploads' > "$tmp"
gzip -t "$tmp"
[[ -s "$tmp" ]] || { echo "ERROR: backup archive is empty" >&2; exit 1; }
mv "$tmp" "$archive"
chmod 600 "$archive"
sha256sum "$archive" > "$archive.sha256"
find "$BACKUP_DIR" -maxdepth 1 -type f -name 'iia-data-*.tar.gz*' -mtime "+$RETENTION_DAYS" -delete

echo "Backup created: $archive"
echo "IMPORTANT: copy this archive and checksum to independent off-site storage."
