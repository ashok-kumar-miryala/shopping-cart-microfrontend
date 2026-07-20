# ─────────────────────────────────────────────────────────────────────────────
# Products MFE – Dockerfile
#
# Build context: repository root (shopping-cart-mf/)
#
#   docker build -f products/Dockerfile --target development .
#   docker build -f products/Dockerfile --target production  .
#
# Stages:
#   deps         – installs npm workspace dependencies (cached layer)
#   development  – runs webpack-dev-server on port 3001
#   builder      – produces optimised static assets in /workspace/products/dist
#   production   – nginx:alpine serves the build; exposes port 80
# ─────────────────────────────────────────────────────────────────────────────

# ── deps ───────────────────────────────────────────────────────────────────────
FROM node:20-alpine AS deps
WORKDIR /workspace

# Copy workspace manifests first (better layer caching)
COPY package.json package-lock.json* ./
COPY products/package.json  ./products/
COPY cart/package.json      ./cart/
COPY checkout/package.json  ./checkout/
COPY shell/package.json     ./shell/
COPY shared/package.json    ./shared/

RUN npm install --legacy-peer-deps

# ── development ────────────────────────────────────────────────────────────────
FROM deps AS development

COPY . .

WORKDIR /workspace/products
EXPOSE 3001

CMD ["npx", "webpack", "serve", \
     "--config", "webpack.config.js", \
     "--mode", "development", \
     "--port", "3001", \
     "--host", "0.0.0.0"]

# ── builder ────────────────────────────────────────────────────────────────────
FROM deps AS builder

COPY . .

WORKDIR /workspace/products
RUN npx webpack --config webpack.config.js --mode production

# ── production ─────────────────────────────────────────────────────────────────
FROM nginx:alpine AS production

COPY --from=builder /workspace/products/dist /usr/share/nginx/html
COPY products/nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
