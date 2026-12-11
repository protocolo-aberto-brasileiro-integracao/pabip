# CLAUDE.md — monorepo PABIP (`pabip`)

Especificação, site e gateway de referência do PABIP (Protocolo Aberto Brasileiro de Integração
Público-Privado) num repositório só. Este arquivo tem o que vale para o repo inteiro. O que é de
um app só está no `CLAUDE.md` do próprio app:

- `apps/site/CLAUDE.md` — site de documentação (Docusaurus).
- `apps/gateway/CLAUDE.md` — implementação de referência do gateway (NestJS + Prisma).

Repositório **público** (org `protocolo-aberto-brasileiro-integracao`), sob Apache-2.0. Nada de
segredo, dado de cliente ou referência a infraestrutura interna da Gabriel em commits, issues ou PRs.

**Abertura:** o PABIP é feito por pessoas da Gabriel e é do Brasil. A norma, o código e as imagens
não podem depender de infraestrutura da Gabriel (runners, registries, pacotes privados, MCPs ou
módulos Terraform internos): qualquer um precisa conseguir buildar, testar e hospedar tudo daqui.
A exceção é a hospedagem do site oficial (`pabip.org.br`), que a Gabriel faz na AWS dela para o
Instituto Cobogó; o repo só guarda o script de deploy e lê os identificadores de variáveis do GitHub.

## Mapa

| Parte   | Pasta           | Stack                                        | Local                    |
| ------- | --------------- | -------------------------------------------- | ------------------------ |
| spec    | `spec/`         | Markdown (`PROTOCOLO.md`), OpenAPI 3, legado | —                        |
| site    | `apps/site/`    | Docusaurus 3, Playwright                     | 3000                     |
| gateway | `apps/gateway/` | NestJS 11, Prisma, PostgreSQL, Jest; CLI em `cli/` | 8080 (público), 8081 (admin) |
| marca   | `marca/`        | tokens (`tokens.json`/`tokens.css`), logos, `MARCA.md` | —              |
| deploy  | `deploy/`       | guia de deploy; `deploy/site/` = hospedagem própria com Docker + Caddy | — |

### Como as partes se relacionam

```text
spec/PROTOCOLO.md ──split──► apps/site (aba Especificação, versões congeladas, llms.txt)
spec/openapi/*.yaml ───────► apps/site (Swagger UI em /api/, referência OpenAPI)
marca/ ──sync-brand────────► apps/site (tokens, logos)
spec/ ─────(conformidade)──► apps/gateway (implementa a norma; não lê spec/ em runtime)
```

## Regras entre partes

- **A norma é `spec/PROTOCOLO.md`.** O site nunca a altera; `npm run check:site` falha se as
  páginas geradas divergirem dela. Mudou a norma? Rode o check do site no mesmo PR.
- **OpenAPI:** `spec/openapi/*.yaml` e o `.html` ao lado andam juntos (o `check-openapi` compara).
- **Versões da norma são congeladas** em `apps/site/spec_versioned_docs/version-*/_fonte/` com
  sha256. Não edite esses arquivos: crie um snapshot novo (`npm run snapshot -- vX.Y` no site).
- **Gateway:** comportamento divergente da norma é bug do gateway, não da norma — salvo decisão
  registrada em issue.

## Comandos (na raiz)

```bash
npm ci && npm run install:all   # ferramentas da raiz + dependências de cada app
npm run check:site              # checks do site contra spec/
npm run build:site
npm run lint:gateway
npm run test:gateway            # testes unitários do gateway e da CLI
npm run build:gateway
```

Cada app tem `package.json` e lockfile próprios (sem workspaces na raiz). O `package.json` da raiz
só tem as ferramentas de commit.

## Commits, hooks e CI

- **Conventional Commits** (commitlint), assunto em português. Escopos: `site`, `gateway`, `spec`, `ci`.
- **Hooks (husky):** `commit-msg` → commitlint; `pre-commit` → lint-staged (eslint no gateway);
  `pre-push` → testes do gateway + checks do site.
- **CI/CD:** `.github/workflows/main.yml` detecta o que mudou (`dorny/paths-filter`) e roda só a
  trilha do app afetado:
  - site: CI → deploy na AWS, S3 + CloudFront (`apps/site/scripts/deploy-aws.sh`) + imagem no GHCR;
  - gateway: CI → imagem.

  O check obrigatório do ruleset é **`CI result`**. As imagens saem de `.github/workflows/image.yml`
  (reutilizável, multi-arch em runners nativos) e as releases, de `release.yml` (tags `<app>-vX.Y.Z`).
- **Imagens:** `ghcr.io/protocolo-aberto-brasileiro-integracao/pabip-<app>`. O deploy do site publica
  exatamente o `build/` que o CI testou. Detalhes, tokens e rollback em `deploy/README.md`.
- Runners do GitHub, nunca self-hosted: o repo é público. Actions fixadas por SHA.

## Versionamento

Tags com prefixo por parte: `spec-vX.Y`, `gateway-vX.Y.Z`, `site-vX.Y.Z`.
