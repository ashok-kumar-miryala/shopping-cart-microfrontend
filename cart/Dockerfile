# ─────────────────────────────────────────────────────────────────────────────
# Cart MFE – Dockerfile
#
# Build context: repository root (shopping-cart-mf/)
#
#   docker build -f cart/Dockerfile --target development .
#   docker build -f cart/Dockerfile --target production  .
# ─────────────────────────────────────────────────────────────────────────────

FROM node:20-alpine AS deps
WORKDIR /workspace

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

WORKDIR /workspace/cart
EXPOSE 3002

CMD ["npx", "webpack", "serve", \
     "--config", "webpack.config.js", \
     "--mode", "development", \
     "--port", "3002", \
     "--host", "0.0.0.0"]

# ── builder ────────────────────────────────────────────────────────────────────
FROM deps AS builder

COPY . .

WORKDIR /workspace/cart
RUN npx webpack --config webpack.config.js --mode production

# ── production ─────────────────────────────────────────────────────────────────
FROM nginx:alpine AS production

COPY --from=builder /workspace/cart/dist /usr/share/nginx/html
COPY cart/nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
