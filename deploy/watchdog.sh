#!/bin/sh
# Checks the shop every 5 minutes and e-mails ALERT_EMAIL (deploy/.env) when
# something goes wrong, then once more when it is fixed. Run from the
# repository root on the server, by cron:
#   */5 * * * * cd /opt/long-pech && sh deploy/watchdog.sh
# It cannot warn if the whole server is down: an outside monitor does that
# (see docs/MISE_EN_LIGNE.md).
set -u
ENV_FILE=${ENV_FILE:-deploy/.env}
COMPOSE="docker compose -f deploy/docker-compose.yml --env-file $ENV_FILE"
STATE=deploy/.watchdog-state

setting() { grep -m1 "^$1=" "$ENV_FILE" | cut -d= -f2-; }

problems=""
add() { problems="$problems- $1
"; }

# Every service runs, and is healthy when it has a health check.
services="postgres redis backend storefront caddy"
case "$(setting COMPOSE_PROFILES)" in *stats*) services="$services umami" ;; esac
for service in $services; do
  status=$($COMPOSE ps --format '{{.State}} {{.Health}}' "$service" 2>/dev/null)
  case "$status" in
    "running healthy" | "running ") ;;
    "running starting") ;;
    "") add "$service ne tourne pas" ;;
    *) add "$service : $status" ;;
  esac
done

# Both addresses answer from the outside.
for url in "https://$(setting SHOP_DOMAIN)/fr" "https://$(setting API_DOMAIN)/health"; do
  code=$(curl -s -o /dev/null -w '%{http_code}' --max-time 20 ${WATCHDOG_CURL_OPTS:-} "$url")
  [ "$code" = 200 ] || add "$url répond $code"
done

# Disk space.
used=$(df -P . | awk 'NR==2 { sub("%", "", $5); print $5 }')
[ "$used" -lt 85 ] || add "disque plein à $used %"

# Last night's backup.
if [ -z "$(find deploy/backups -name 'medusa_*.dump' -mmin -1560 2>/dev/null | head -1)" ]; then
  add "aucune sauvegarde depuis plus de 26 heures (deploy/backup.sh)"
fi

# Errors written by the backend in the last 15 minutes.
errors=$($COMPOSE logs --since 15m backend 2>/dev/null | grep -c '"level":"error"')
[ "$errors" -lt 5 ] || add "$errors erreurs du backend en 15 minutes ($COMPOSE logs --since 15m backend)"

# E-mail only when the state changes.
previous=$(cat "$STATE" 2>/dev/null || true)
[ "$(printf '%s' "$problems")" = "$previous" ] && exit 0
printf '%s' "$problems" > "$STATE"

to=$(setting ALERT_EMAIL)
[ -n "$to" ] || to=$(setting DOMAIN_EMAIL)
if [ -n "$problems" ]; then
  subject="[Boutique Long-Pech] Problème détecté"
  body="La surveillance de la boutique a détecté :

$problems
Journaux : $COMPOSE logs --tail 200 <service>
Guide : docs/MISE_EN_LIGNE.md, « En cas de problème »."
else
  subject="[Boutique Long-Pech] Tout est rentré dans l'ordre"
  body="Les problèmes signalés plus tôt ont disparu."
fi
echo "$subject"; printf '%s\n' "$problems"

host=$(setting SMTP_HOST); port=$(setting SMTP_PORT); user=$(setting SMTP_USER)
from=$(setting EMAIL_FROM | sed 's/.*<\(.*\)>.*/\1/')
[ "$host" = host.docker.internal ] && host=localhost
case "$port" in
  465) url="smtps://$host:$port"; tls="" ;;
  *) url="smtp://$host:${port:-587}"; tls="--ssl-reqd" ;;
esac
# A local test inbox (Mailpit) has neither TLS nor login.
[ -z "$user" ] && tls=""
printf 'From: Boutique Long-Pech <%s>\nTo: %s\nSubject: %s\nContent-Type: text/plain; charset=utf-8\n\n%s\n' \
  "$from" "$to" "=?UTF-8?B?$(printf '%s' "$subject" | base64 | tr -d '\n')?=" "$body" > deploy/.watchdog-mail
curl -s $tls --url "$url" --mail-from "$from" --mail-rcpt "$to" \
  ${user:+--user "$user:$(setting SMTP_PASSWORD)"} --upload-file deploy/.watchdog-mail \
  || echo "Could not send the alert e-mail" >&2
rm -f deploy/.watchdog-mail
