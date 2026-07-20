# ─────────────────────────────────────────────────────────────────────────────
# Shell (Host) MFE – Dockerfile
#
# Build context: repository root (shopping-cart-mf/)
#
#   docker build -f shell/Dockerfile --target development .
#   docker build -f shell/Dockerfile --target production  .
#
# Production build ARGs allow overriding remote URLs for non-localhost deploys:
#   docker build -f shell/Dockerfile --target production \
#     --build-arg PRODUCTS_REMOTE=http://products.example.com/remoteEntry.js \
#     --build-arg CART_REMOTE=http://cart.example.com/remoteEntry.js \
#     --build-arg CHECKOUT_REMOTE=http://checkout.example.com/remoteEntry.js .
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

WORKDIR /workspace/shell
EXPOSE 3000

ENV REACT_APP_API_URL=http://localhost:4000/api/v1

CMD ["npx", "webpack", "serve", \
     "--config", "webpack.config.js", \
     "--mode", "development", \
     "--port", "3000", \
     "--host", "0.0.0.0"]

# ── builder ────────────────────────────────────────────────────────────────────
FROM deps AS builder

ARG REACT_APP_API_URL=http://localhost:4000/api/v1
ENV REACT_APP_API_URL=${REACT_APP_API_URL}

COPY . .

WORKDIR /workspace/shell
RUN npx webpack --config webpack.config.js --mode production

# ── production ─────────────────────────────────────────────────────────────────
FROM nginx:alpine AS production

COPY --from=builder /workspace/shell/dist /usr/share/nginx/html
COPY shell/nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
