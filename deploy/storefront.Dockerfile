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
COPY deploy/storefront-start.sh /storefront-start.sh
# Version of the code, part of the name of the build folder.
RUN find apps/storefront -type f -not -path "*/node_modules/*" -not -path "*/.builds/*" -print0 \
  | sort -z | xargs -0 sha256sum | sha256sum | cut -c1-16 > /source-hash
WORKDIR /repo/apps/storefront
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 REQUIRE_PRODUCTION_ENV=true
EXPOSE 8000
# The site is built on first start, from the running backend, and kept in the
# `storefront-builds` volume (see storefront-start.sh).
ENTRYPOINT ["sh", "/storefront-start.sh"]
CMD ["start"]
