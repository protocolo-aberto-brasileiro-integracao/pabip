# Site do PABIP

Site em Docusaurus 3, executado apenas localmente.

```bash
npm ci
npm run build          # RASCUNHO local (PABIP_DRAFT=1): <Dono> visível; pipeline em scripts/build.mjs
npm run build:release  # RELEASE estrito: falha enquanto houver <Dono> (decisões do dono pendentes)
npm run check   # split + verificações de integridade (falha = build falha)
npm run check:negative   # prova que cada verificação falha com um defeito injetado (cópia temporária)
npm run serve   # serve build/ em http://localhost:3000
npm run start   # desenvolvimento
```

Estrutura (ver `docs-plano/03-plano-implementacao-site.md` §2.2):

- `content/{docs,adotantes,comunidade}/` — conteúdo editorial escrito à mão.
- `.generated/spec/` — páginas da Especificação geradas de `PROTOCOLO.md` (não versionado; não editar).
- `sidebars/` — uma sidebar por instância do plugin docs.

Verificações (`scripts/check-*.mjs`, doc 03 §2.4): cobertura e reconstrução sem perda do PROTOCOLO.md (inclui ordem), vocabulário normativo, âncoras/§, idempotência do split e avisos sobre achados da fonte (A-01, A-03, A-04, A-05, A-07). Desde a 3.1: trechos literais do Preâmbulo (`content/*/_protocolo/`, gerados pelo split, não editar) verificados nas páginas editoriais; `check-literals` (valores normativos nas páginas editoriais idênticos à fonte e com link §); `check-placeholders` (`<Dono id="D-xx">…</Dono>` só com `PABIP_DRAFT=1`; sem a variável o build falha se houver placeholder).

Desde a 3.2: `check-literals` exige que o link § da linha seja o da seção onde o valor aparece na fonte e reconhece unidades/números por extenso; `derive-errors` (catálogo `/especificacao/rascunho/referencia/erros`, gerado pelo split, une por `type` e avisa A-01); `check-openapi` (yaml de `swagger/` × spec: versão, `type`, escopos, grandezas, html × yaml); `build-api` copia o yaml e o Swagger UI para `static/api/` (gitignored) com `servers` só com placeholders neutros (D-09); `swagger/serve.py` não é publicado. O `postbuild` confere a cópia em `build/api/` (`check-openapi --published`).

Fase 4 (agentes e máquinas): o plugin local `src/plugins/llms-manifest.mjs` grava o mapa fonte → rota em `.docusaurus/`; no `postbuild`, `build-llms` gera um `.md` gêmeo por página (mesma URL + `.md`), `/llms.txt` e `/llms-full.txt`, e `check-llms` confere HTML × `.md`, a cobertura do `llms.txt`, a contagem normativa (`llms-full` e `.md` = PROTOCOLO.md) e a ausência de resíduo JSX/MDX. Cada página tem "Copiar página" (copiar / ver como Markdown / baixar `.md`) e um bloco `sr-only` que aponta para `/llms.txt`. `ajv` e `ajv-formats` são devDependencies fixadas (usadas por `check-examples`).

Fase 5: abas Adotantes e Comunidade (com o grupo Marca: galeria de `marca/logo`, paleta e escala geradas de `marca/tokens.json`, copiados por `sync-brand` para `static/marca/` e `src/data/`); busca local ⌘K/Ctrl+K (`@easyops-cn/docusaurus-search-local` 0.55.3, pt, sem acento via `src/plugins/search-fold.mjs`); `/llms-full.txt` inclui a Comunidade. Os antigos `prebuild`/`postbuild` agora estão em `scripts/build.mjs` (mesmas etapas nos dois modos). `npm run check` sozinho roda em modo release (use `PABIP_DRAFT=1 npm run check` para rascunho).

Fase 6 (QA, impressão, legado e snapshot):

```bash
npm run snapshot -- v0.4   # congela a versão (spec_versioned_docs/version-v0.4 + _fonte/ com sha256); recusa regravar sem --force
npm run check:snapshots    # sha256 da fonte congelada, regeneração idêntica e coverage/normative/anchors sobre cada snapshot (roda no `check`)
npm run pdf                # depois do build: PDF da rota /especificacao/rascunho/imprimir → build/pdf/ (Chromium do Playwright, local)
npm run qa                 # depois do build: Lighthouse mobile, axe, 404/redirects, teclado, 0 rede externa → docs-plano/impl/qa-6/
```

- A versão **Atual** é o snapshot mais recente de `spec_versions.json` (hoje v0.4): `/especificacao/` e `/especificacao/latest` redirecionam para ela. O `PROTOCOLO.md` vivo é o **Rascunho** (`/especificacao/rascunho/…`), com banner. Os checks rodam sobre um snapshot com `PABIP_SPEC_VERSION=v0.4`.
- `merge_title: true` no `page-map.yaml` evita o H1 que repetia o cabeçalho da única seção da página. O H1 continua disponível para leitores de tela, e a cobertura não muda.
- A rota de impressão é gerada pelo split em `src/pages/especificacao/rascunho/imprimir.js` (gitignored), com `src/components/PrintSpec.js` e `src/css/print.css`.
