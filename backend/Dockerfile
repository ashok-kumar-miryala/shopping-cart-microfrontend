# ─────────────────────────────────────────────────────────────────────────────
# Backend – Dockerfile
#
# Stages:
#   development  – runs nodemon for hot-reload
#   production   – lean node:20-alpine image, runs server.js directly
#
# Build context should be the `backend/` directory.
# ─────────────────────────────────────────────────────────────────────────────

# ── base ───────────────────────────────────────────────────────────────────────
FROM node:20-alpine AS base
WORKDIR /app

COPY package.json ./
RUN npm install --frozen-lockfile 2>/dev/null || npm install

COPY . .

# ── development ────────────────────────────────────────────────────────────────
FROM base AS development

ENV PORT=4000
ENV NODE_ENV=development
EXPOSE 4000

CMD ["node", "node_modules/.bin/nodemon", "--watch", ".", "server.js"]

# ── production ─────────────────────────────────────────────────────────────────
FROM base AS production

ENV PORT=4000
ENV NODE_ENV=production
EXPOSE 4000

CMD ["node", "server.js"]
