# CLAUDE.md — apps/site

Site de documentação do PABIP em Docusaurus 3. Regras do repo inteiro estão no `CLAUDE.md` da raiz;
o detalhe de cada script está no `README.md` desta pasta.

## O que é gerado e o que é escrito à mão

- **Gerado (não editar):** `.generated/spec/` (aba Especificação, saída do split de
  `../../spec/PROTOCOLO.md`), `content/*/_protocolo/` (trechos literais do Preâmbulo),
  `static/api/` (cópia do OpenAPI), `static/marca/`, `src/css/tokens.css`, `src/data/marca-tokens.json`
  e a rota de impressão em `src/pages/especificacao/`. Todos estão no `.gitignore`.
- **Congelado (não editar):** `spec_versioned_docs/version-*/` — snapshots da norma com sha256 em
  `_fonte/origem.json`. Para uma versão nova: `npm run snapshot -- vX.Y`.
- **Escrito à mão:** `content/{docs,adotantes,comunidade}/`, `src/`, `page-map.yaml` (manifesto
  página ↔ cabeçalhos do PROTOCOLO.md) e `scripts/`.

## Caminhos fora do app

`scripts/lib/page-map.mjs` exporta `SITE_DIR` (esta pasta) e `REPO_ROOT` (`../..`). Use `REPO_ROOT`
para chegar em `spec/` e `marca/`; não espalhe `'..'` novos pelos scripts.

## Comandos

```bash
npm ci
npm run check            # split + todas as verificações contra a norma (o que o CI roda)
npm run check:negative   # cada verificação precisa pegar o defeito injetado
npm run build            # rascunho (PABIP_DRAFT=1); build:release falha com <Dono> pendente
npm run start            # desenvolvimento, http://localhost:3000
npx playwright test      # e2e (depois do build); screenshots vão para test-results/
npm run qa               # depois do build: Lighthouse/axe → qa-report/
```

## Deploy

Produção: AWS, bucket S3 privado atrás do CloudFront, domínio `pabip.org.br`. O CI publica o
artefato `build/` do job de CI com `scripts/deploy-aws.sh`; `build/_redirects` vira o key value
store da CloudFront Function (301 no servidor). Headers, regras de URL e rollback em
`../../deploy/README.md`.

## Imagem

`Dockerfile` (contexto = raiz do monorepo, filtrado por `Dockerfile.dockerignore`): build do
Docusaurus em Node 24 e Caddy sem privilégios servindo `build/` na 8080 (`Caddyfile`, com
`/healthz`). Arquivo gerado novo precisa entrar no `.gitignore` **e** no `Dockerfile.dockerignore`.
Senão, o split falha no build da imagem (EXDEV ao renomear pasta copiada do disco).

## Regras

- Afirmação normativa (DEVE, NÃO DEVE, DEVERIA, PODE…) só existe em `spec/PROTOCOLO.md`. Página
  editorial que cita valor normativo precisa ser idêntica à fonte e linkar a seção (`check-literals`).
- Ao mexer num check, rode `npm run check:negative`: um check que não falha com o defeito não serve.
- Marca: cores só via tokens (`var(--…)`), nada de azul nem fonte externa (`check-brand`).
