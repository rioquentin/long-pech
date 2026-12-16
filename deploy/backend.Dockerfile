# Medusa backend + admin. Build context: the repository root.
#   docker build -f deploy/backend.Dockerfile -t long-pech-backend .
FROM node:24-alpine
RUN corepack enable
WORKDIR /repo

# Dependencies first, so a code change does not reinstall them.
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml .npmrc ./
COPY apps/backend/package.json apps/backend/
COPY apps/storefront/package.json apps/storefront/
RUN pnpm install --frozen-lockfile --filter @dtc/backend...

COPY apps/backend apps/backend
WORKDIR /repo/apps/backend
RUN pnpm build \
  # The build runs from the repository's node_modules (exact lockfile).
  && ln -s /repo/apps/backend/node_modules .medusa/server/node_modules

ENV NODE_ENV=production
WORKDIR /repo/apps/backend/.medusa/server
EXPOSE 9000
# Migrations are safe to run at every start: only new ones apply.
CMD ["sh", "-c", "npx medusa db:migrate && npx medusa start"]
