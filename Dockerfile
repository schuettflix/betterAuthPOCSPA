FROM node:22-alpine

WORKDIR /app

LABEL org.opencontainers.image.source="https://github.com/schuettflix/better-auth"

ENV CI=true
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"

RUN corepack enable

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY server/package.json ./server/
COPY client/package.json ./client/
RUN --mount=type=cache,id=pnpm,target=/pnpm/store pnpm install --frozen-lockfile

COPY server/ ./server/
COPY client/ ./client/

# Generate Prisma client
RUN pnpm --filter server db:generate

# Build client (React frontend)
RUN pnpm --filter client build

# Build server (TypeScript)
RUN pnpm --filter server build

# Copy built client to server's public directory
RUN mkdir -p /app/server/public && cp -r /app/client/dist/* /app/server/public/

EXPOSE 3000
CMD [ "sh", "-c", "cd server && npx prisma migrate deploy && node dist/index.js" ]
