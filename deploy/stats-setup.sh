#!/bin/sh
# Sets up the visit statistics (Umami), once: creates its database, starts it,
# replaces Umami's default password (admin / umami) by STATS_ADMIN_PASSWORD and
# registers the shop. Prints STATS_WEBSITE_ID, to copy into deploy/.env.
# From the repository root, with COMPOSE_PROFILES=stats and STATS_DOMAIN set.
set -eu
ENV_FILE=${ENV_FILE:-deploy/.env}
COMPOSE="docker compose -f deploy/docker-compose.yml --env-file $ENV_FILE"
setting() { grep -m1 "^$1=" "$ENV_FILE" | cut -d= -f2-; }

PASSWORD=$(setting STATS_ADMIN_PASSWORD)
SHOP=$(setting SHOP_DOMAIN)
[ "${#PASSWORD}" -ge 12 ] || { echo "Set STATS_ADMIN_PASSWORD (12 characters or more) in $ENV_FILE" >&2; exit 1; }

$COMPOSE exec -T postgres sh -c \
  'psql -U medusa -d medusa -tAc "select 1 from pg_database where datname = '"'umami'"'" | grep -q 1 || createdb -U medusa umami'
$COMPOSE up -d umami caddy
echo "Waiting for Umami…"
i=0
until $COMPOSE exec -T umami wget -qO- http://127.0.0.1:3000/api/heartbeat >/dev/null 2>&1; do
  i=$((i + 1)); [ "$i" -ge 60 ] && { echo "Umami does not start: $COMPOSE logs umami" >&2; exit 1; }
  sleep 5
done

# Umami's API, from inside its container.
api() { code=$1; shift; $COMPOSE exec -T umami node -e "$code" "$@"; }
login='async function login(password) {
  const r = await fetch("http://127.0.0.1:3000/api/auth/login", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ username: "admin", password }) })
  return r.ok ? (await r.json()).token : null
}'
api "$login
(async () => {
  const wanted = process.argv[1], shop = process.argv[2]
  let token = await login(wanted)
  if (!token) {
    token = await login('umami')
    if (!token) throw new Error('Cannot sign in to Umami with STATS_ADMIN_PASSWORD nor the default password')
    const changed = await fetch('http://127.0.0.1:3000/api/me/password', { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + token }, body: JSON.stringify({ currentPassword: 'umami', newPassword: wanted }) })
    if (!changed.ok) throw new Error('Password change refused: ' + changed.status)
    console.log('Default password replaced.')
    // The change ends the session: sign in again.
    token = await login(wanted)
  }
  const auth = { 'content-type': 'application/json', authorization: 'Bearer ' + token }
  const list = await (await fetch('http://127.0.0.1:3000/api/websites', { headers: auth })).json()
  if (!Array.isArray(list.data ?? list)) throw new Error('Unexpected answer from Umami: ' + JSON.stringify(list))
  let site = (list.data ?? list).find((w) => w.domain === shop)
  if (!site) {
    site = await (await fetch('http://127.0.0.1:3000/api/websites', { method: 'POST', headers: auth, body: JSON.stringify({ name: 'Boutique Long-Pech', domain: shop }) })).json()
  }
  console.log('STATS_WEBSITE_ID=' + site.id)
})().catch((e) => { console.error(e.message); process.exit(1) })
" "$PASSWORD" "$SHOP"
echo "Copy STATS_WEBSITE_ID into $ENV_FILE, then rebuild the site:"
echo "  $COMPOSE run --rm storefront prebuild && $COMPOSE up -d storefront"
