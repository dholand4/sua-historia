FROM node:24-slim

WORKDIR /app

COPY package.json package-lock.json ./
COPY apps/api/package.json ./apps/api/package.json
COPY apps/web/package.json ./apps/web/package.json
COPY packages/shared/package.json ./packages/shared/package.json

RUN --mount=type=cache,target=/root/.npm \
    NODE_OPTIONS="--dns-result-order=ipv4first" \
    npm ci --workspace=@storyforge/api --workspace=@storyforge/shared --include-workspace-root \
    --no-audit --no-fund --maxsockets=4 --fetch-retries=5 --fetch-retry-mintimeout=2000 --fetch-retry-maxtimeout=20000

COPY packages/shared ./packages/shared
COPY apps/api ./apps/api

WORKDIR /app/apps/api

RUN mkdir -p /app/apps/api/data

EXPOSE 3000

CMD ["/app/node_modules/.bin/tsx", "src/main.ts"]
