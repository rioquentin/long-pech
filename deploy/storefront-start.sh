#!/bin/sh
# Starts the storefront from a build kept in the `storefront-builds` volume.
#
# The site can only be built once the backend runs (its pages are rendered
# from the catalogue), so not in the image. Each build is kept in a folder
# named after the code version and the public settings: a restart (server
# reboot, crash) reuses it and the site is back in seconds. A new version is
# built beforehand with `prebuild`, while the old one keeps serving:
#   shop build storefront && shop run --rm storefront prebuild && shop up -d storefront
set -eu
cd /repo/apps/storefront

SETTINGS="$(cat /source-hash) $NEXT_PUBLIC_MEDUSA_BACKEND_URL $NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY $NEXT_PUBLIC_BASE_URL $NEXT_PUBLIC_DEFAULT_REGION $NEXT_PUBLIC_STRIPE_KEY ${NEXT_PUBLIC_UMAMI_URL:-} ${NEXT_PUBLIC_UMAMI_WEBSITE_ID:-}"
VERSION=$(printf '%s' "$SETTINGS" | sha256sum | cut -c1-16)
BUILDS=.builds
export NEXT_DIST_DIR="$BUILDS/$VERSION"

wait_for_backend() {
  echo "Waiting for the backend…"
  i=0
  until wget -qO- "$MEDUSA_BACKEND_INTERNAL_URL/health" >/dev/null 2>&1; do
    i=$((i + 1))
    [ "$i" -ge 120 ] && { echo "The backend does not answer: cannot build." >&2; exit 1; }
    sleep 5
  done
}

build() {
  if [ -f "$NEXT_DIST_DIR/BUILD_ID" ]; then
    echo "Build $VERSION already there."
    return
  fi
  wait_for_backend
  echo "Building version $VERSION (1 to 3 minutes)…"
  rm -rf "$NEXT_DIST_DIR"
  pnpm build
  # Keep the two most recent builds (the current one and the previous one).
  ls -1t "$BUILDS" | tail -n +3 | while read -r old; do rm -rf "$BUILDS/$old"; done
}

build
if [ "${1:-start}" = "prebuild" ]; then
  exit 0
fi
exec pnpm start
