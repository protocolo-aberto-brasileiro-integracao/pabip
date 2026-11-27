# CLAUDE.md — apps/gateway

Implementação de referência de um gateway PABIP (NestJS 11 + Prisma + PostgreSQL), com a CLI
`pabip-gatewayctl` em `cli/` (workspace npm). Regras do repo inteiro estão no `CLAUDE.md` da raiz;
arquitetura e operação estão no `README.md` desta pasta.

## Pontos que não são óbvios

- **Dois listeners:** público (`GATEWAY_PUBLIC_PORT`, 8080: webhook de analíticos e passthrough
  `/peers/*`) e admin (`GATEWAY_ADMIN_PORT`, 8081: parceiros, tokens, config, `/healthz`,
  `/readyz`, `/metrics`). Rota administrativa nunca vai para o listener público.
- **Stateless:** todo estado durável fica no Postgres da instância.
- **Dois schemas Prisma:** o principal (`prisma/`) e o do output-sink em banco
  (`prisma/output-sink/schema.prisma`). O `postinstall` gera os dois clients.
- **Node 24:** o `Dockerfile` usa `node:24-bookworm-slim` e o CI usa o `.nvmrc` da raiz
  (`lts/krypton`). Mudar a versão de Node exige mudar os dois juntos.
- **Imagem e releases:** publicada em `ghcr.io/protocolo-aberto-brasileiro-integracao/pabip-gateway`.
  `edge` a cada push na main; `X.Y.Z`, `X.Y` e `latest` só com a tag `gateway-vX.Y.Z`
  (`.github/workflows/release.yml`). O instalador (`pabip-gateway-installer`) e o
  `docker-compose.prod.yml.example` consomem `latest`.
- **SDK:** os DTOs e contratos do protocolo vêm de `@protocolo-aberto-brasileiro-integracao/pabip-sdk`
  (repo `lib-pabip-sdk`, fora deste monorepo).

## Comandos

```bash
npm ci                       # instala gateway + CLI e gera os clients Prisma
npm run lint && npm run lint:cli
npm run build && npm run build:cli
npm test && npm run test:cli # unitários
npm run test:integration     # precisam de Postgres (DATABASE_URL)
npm run test:e2e             # idem; ver env do job "gateway" em .github/workflows/main.yml
docker compose -f docker-compose.dev.yml up -d
```

## Regras

- Comportamento que diverge de `spec/PROTOCOLO.md` é bug do gateway.
- Variável de ambiente nova: atualizar `.env.example` e o README no mesmo PR.
- Mudança de schema: migration Prisma incluída no PR.
- Os testes `config-cache.service.spec.ts` dependem de `GATEWAY_ENTE_PUBLICO_NAME` **ausente** do
  ambiente: não a defina globalmente.
