# Next.js storefront. Build context: the repository root.
#   docker build -f deploy/storefront.Dockerfile -t long-pech-storefront .
FROM node:24-alpine
RUN corepack enable
WORKDIR /repo

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml .npmrc ./
COPY apps/backend/package.json apps/backend/
COPY apps/storefront/package.json apps/storefront/
RUN pnpm install --frozen-lockfile --filter @dtc/storefront...

COPY apps/storefront apps/storefront
WORKDIR /repo/apps/storefront
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 REQUIRE_PRODUCTION_ENV=true
EXPOSE 8000
# Built when the container starts, not in the image: the static pages
# (home, wine pages, legal pages) are rendered from the backend's catalogue,
# which is only reachable once the stack runs. A start takes 1 to 3 minutes.
CMD ["sh", "-c", "pnpm build && pnpm start"]
