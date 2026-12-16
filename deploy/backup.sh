#!/bin/sh
# Backs up the shop: the database and the uploaded images, in deploy/backups/
# (keeps 30 days). Run from the repository root on the server, every night:
#   crontab -e  →  30 3 * * * cd /opt/long-pech && sh deploy/backup.sh
# Copy deploy/backups/ off the server too (see docs/MISE_EN_LIGNE.md).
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
echo "Backup written: $DIR/medusa_$STAMP.dump, $DIR/uploads_$STAMP.tar.gz"
