# PABIP — Protocolo Aberto Brasileiro de Integração Público-Privado

Monorepo do PABIP: a especificação normativa, o site de documentação e a implementação de referência do gateway.

| Pasta | O que é | Fonte da verdade de |
|---|---|---|
| [`spec/`](spec/) | Especificação oficial: [`PROTOCOLO.md`](spec/PROTOCOLO.md), contrato [OpenAPI](spec/openapi/) e versões [legadas](spec/legado/) (PDF/DOCX) | A norma. Site e gateway seguem o que está aqui. |
| [`apps/site/`](apps/site/) | Site de documentação (Docusaurus). Gera a aba Especificação a partir de `spec/PROTOCOLO.md` e publica o Swagger UI de `spec/openapi/` | A apresentação da norma |
| [`apps/gateway/`](apps/gateway/) | Implementação de referência de um gateway PABIP (NestJS + Prisma), com a CLI em `apps/gateway/cli/` | O comportamento de referência |
| [`marca/`](marca/) | Tokens, logos e guia da marca usados pelo site | Identidade visual |

## Como trabalhar

Node 24 (`.nvmrc`). Cada app tem `package.json` e lockfile próprios; a raiz só tem as ferramentas de commit.

```bash
nvm use
npm ci                  # husky, commitlint, lint-staged
npm run install:all     # + dependências do site e do gateway

npm run check:site      # site × spec/PROTOCOLO.md
npm run build:site
npm run test:gateway    # testes unitários do gateway e da CLI
```

A norma é editada só em `spec/PROTOCOLO.md`. O site **nunca** altera a fonte: o check do site falha se as páginas geradas divergirem dela.

## Commits e CI

- [Conventional Commits](https://www.conventionalcommits.org/) com assunto em português, validados pelo commitlint no hook `commit-msg`.
- `pre-commit` roda o lint-staged; `pre-push` roda os testes do gateway e os checks do site.
- [`.github/workflows/main.yml`](.github/workflows/main.yml) detecta o que mudou e roda só os jobs afetados (site e/ou gateway). O status check obrigatório é **CI result**.

## Versionamento

Cada parte tem tags próprias, com prefixo:

- `spec-vX.Y` — versão da norma (ex.: `spec-v0.5`), congelada no site com `npm run snapshot`.
- `gateway-vX.Y.Z` — releases do gateway.
- `site-vX.Y.Z` — publicações do site, quando necessário.

## Histórico

O gateway veio de [`pabip-gateway`](https://github.com/protocolo-aberto-brasileiro-integracao/pabip-gateway) com o histórico de commits preservado (`git log --follow -- apps/gateway/<arquivo>`).

## Licença

Todo o repositório (especificação, site e gateway) está sob a [Apache License 2.0](LICENSE).
