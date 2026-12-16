#!/bin/sh
# Backs up the shop: the database and the uploaded images, in deploy/backups/
# (keeps 30 days). Run from the repository root on the server, every night:
#   crontab -e  →  30 3 * * * cd /opt/long-pech && sh deploy/backup.sh
# With BACKUP_REMOTE in deploy/.env and deploy/rclone.conf, each backup is also
# copied off the server, kept 90 days there (see docs/MISE_EN_LIGNE.md).
set -eu
COMPOSE="docker compose -f deploy/docker-compose.yml --env-file deploy/.env"
DIR="deploy/backups"
STAMP=$(date +%Y-%m-%d_%H%M)
mkdir -p "$DIR"

$COMPOSE exec -T postgres pg_dump -U medusa -d medusa --format=custom \
  > "$DIR/medusa_$STAMP.dump"
$COMPOSE exec -T backend tar -czf - -C /repo/apps/backend/.medusa/server static \
  > "$DIR/uploads_$STAMP.tar.gz"

find "$DIR" -type f -mtime +30 -delete

# Copy off the server (rclone, from its Docker image: nothing to install).
REMOTE=$(grep -m1 "^BACKUP_REMOTE=" deploy/.env | cut -d= -f2- || true)
if [ -n "$REMOTE" ]; then
  RCLONE="docker run --rm -v $PWD/deploy/rclone.conf:/config/rclone/rclone.conf:ro -v $PWD/$DIR:/data rclone/rclone:1"
  $RCLONE copy /data "$REMOTE" --include "*_$STAMP.*"
  $RCLONE delete "$REMOTE" --min-age 90d
  echo "Copied to $REMOTE"
fi
echo "Backup written: $DIR/medusa_$STAMP.dump, $DIR/uploads_$STAMP.tar.gz"
