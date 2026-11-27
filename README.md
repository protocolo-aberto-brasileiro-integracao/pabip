# PABIP — Protocolo Aberto Brasileiro de Integração Público-Privado

Monorepo do PABIP: a especificação normativa, o site de documentação e a implementação de referência do gateway.

| Pasta | O que é | Fonte da verdade de |
|---|---|---|
| [`spec/`](spec/) | Especificação oficial: [`PROTOCOLO.md`](spec/PROTOCOLO.md), contrato [OpenAPI](spec/openapi/) e versões [legadas](spec/legado/) (PDF/DOCX) | A norma. Site e gateway seguem o que está aqui. |
| [`site/`](site/) | Site de documentação (Docusaurus). Gera a aba Especificação a partir de `spec/PROTOCOLO.md` e publica o Swagger UI de `spec/openapi/` | A apresentação da norma |
| [`gateway/`](gateway/) | Implementação de referência de um gateway PABIP (NestJS + Prisma), com a CLI em `gateway/cli/` | O comportamento de referência |
| [`marca/`](marca/) | Tokens, logos e guia da marca usados pelo site | Identidade visual |
| [`docs-plano/`](docs-plano/) | Planos e relatórios de implementação do site | Histórico de decisões |

## Como trabalhar

Cada pacote é independente (lockfile próprio, sem workspaces na raiz):

```bash
# Site
cd site && npm ci && npm run check && npm run build

# Gateway
cd gateway && npm ci && npm run build && npm test
```

A norma é editada só em `spec/PROTOCOLO.md`. O site **nunca** altera a fonte: `npm run check` no site falha se as páginas geradas divergirem dela.

## Versionamento

Cada componente tem tags próprias, com prefixo:

- `spec-vX.Y` — versão da norma (ex.: `spec-v0.5`), congelada no site com `npm run snapshot`.
- `gateway-vX.Y.Z` — releases do gateway.
- `site-vX.Y.Z` — publicações do site, quando necessário.

## CI

Os workflows em [`.github/workflows/`](.github/workflows/) rodam só quando a pasta correspondente muda:

- `spec-site.yml` — `spec/**`, `site/**`, `marca/**`
- `gateway.yml` — `gateway/**`

## Histórico

O gateway veio de [`pabip-gateway`](https://github.com/protocolo-aberto-brasileiro-integracao/pabip-gateway) com o histórico de commits preservado (`git log -- gateway/`).

## Licenças

- Gateway (`gateway/`): Apache-2.0 — ver [`gateway/LICENSE`](gateway/LICENSE).
- Site (`site/`) e especificação (`spec/`): a definir antes de publicar o repositório.
