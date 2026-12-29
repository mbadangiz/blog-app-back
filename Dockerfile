# syntax=docker/dockerfile:1

FROM node:24-alpine AS base
WORKDIR /app
RUN npm install -g pnpm

# Install all dependencies (including devDependencies for build)
FROM base AS deps
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile --ignore-scripts

# Build the NestJS application
FROM deps AS build
COPY tsconfig.json tsconfig.build.json nest-cli.json ./
COPY src ./src
RUN pnpm run build

# Install production-only dependencies
FROM base AS prod-deps
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --prod --frozen-lockfile --ignore-scripts

# Final all-in-one standalone image (NestJS + embedded PostgreSQL 17, zero .env & zero compose required)
FROM node:24-alpine AS runner

# Install PostgreSQL 17 + contrib (for uuid-ossp) + su-exec for standalone single-image execution
RUN apk add --no-cache postgresql17 postgresql17-contrib postgresql17-client su-exec

ENV NODE_ENV=production \
    PORT=8001 \
    PGDATA=/var/lib/postgresql/data \
    POSTGRES_USER=postgres \
    POSTGRES_PASSWORD=postgres \
    POSTGRES_DB=blog_app \
    USE_EMBEDDED_DB=auto \
    DB_SSL=false \
    DB_SYNCHRONIZE=true \
    AUTO_SEED=true \
    JWT_SECRET=blog-app-practice-secret-change-in-production \
    JWT_EXPIRES_IN=1d

WORKDIR /app

COPY --chown=node:node --from=prod-deps /app/node_modules ./node_modules
COPY --chown=node:node --from=build /app/dist ./dist
COPY --chown=node:node package.json ./package.json

# Bake initial uploads and site settings into the image so nothing is missing
RUN mkdir -p /app/uploads /app/storage && chown -R node:node /app/uploads /app/storage
COPY --chown=node:node uploads ./uploads
COPY --chown=node:node storage ./storage

COPY docker-entrypoint.sh /usr/local/bin/docker-entrypoint.sh
RUN sed -i 's/\r$//' /usr/local/bin/docker-entrypoint.sh && chmod +x /usr/local/bin/docker-entrypoint.sh

EXPOSE 8001

# Persist data if the user mounts volumes; works cleanly even without any volume flags
VOLUME ["/var/lib/postgresql/data", "/app/uploads", "/app/storage"]

HEALTHCHECK --interval=30s --timeout=5s --start-period=30s --retries=3 \
  CMD node -e "const port = process.env.PORT || 8001; fetch('http://127.0.0.1:' + port + '/').then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1));"

ENTRYPOINT ["/usr/local/bin/docker-entrypoint.sh"]
