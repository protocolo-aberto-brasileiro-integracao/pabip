# syntax=docker/dockerfile:1
#
# Imagem do site do PABIP: build estático do Docusaurus servido pelo Caddy, sem
# privilégios, na porta 8080 (HTTP puro; TLS fica com o proxy na frente).
#
# O contexto de build é a RAIZ do monorepo, porque o site é gerado de spec/ e marca/:
#   docker build -f apps/site/Dockerfile -t pabip-site .
# O que entra no contexto está em apps/site/Dockerfile.dockerignore.
#
# BUILD_SCRIPT=build (padrão) gera o RASCUNHO, com as decisões <Dono> pendentes visíveis.
# BUILD_SCRIPT=build:release é o modo estrito: falha enquanto houver <Dono> no conteúdo.

ARG NODE_IMAGE=node:24-bookworm-slim
ARG CADDY_IMAGE=caddy:2.11-alpine

FROM ${NODE_IMAGE} AS build
WORKDIR /repo
ENV NPM_CONFIG_UPDATE_NOTIFIER=false \
    NPM_CONFIG_FUND=false \
    NPM_CONFIG_AUDIT=false
# Dependências primeiro: a camada só é refeita quando o lockfile muda.
COPY apps/site/package.json apps/site/package-lock.json apps/site/
RUN --mount=type=cache,target=/root/.npm npm ci --prefix apps/site
COPY spec/ spec/
COPY marca/ marca/
COPY apps/site/ apps/site/
ARG BUILD_SCRIPT=build
RUN npm run --prefix apps/site "${BUILD_SCRIPT}"

FROM ${CADDY_IMAGE} AS runtime
# Caddy sem admin API e sem estado em disco: só serve arquivos.
ENV XDG_CONFIG_HOME=/tmp/caddy-config \
    XDG_DATA_HOME=/tmp/caddy-data
COPY apps/site/Caddyfile /etc/caddy/Caddyfile
COPY --from=build --chown=0:0 /repo/apps/site/build /srv
RUN caddy validate --config /etc/caddy/Caddyfile --adapter caddyfile
USER 65534:65534
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1:8080/healthz || exit 1
CMD ["caddy", "run", "--config", "/etc/caddy/Caddyfile", "--adapter", "caddyfile"]
