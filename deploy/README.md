# Deploy

O PABIP é um projeto aberto e independente: nada aqui depende da infraestrutura de uma
empresa. As contas de hospedagem e o registry são do próprio projeto.

| App | Onde roda | Como chega à produção |
|---|---|---|
| site | Cloudflare Workers (Worker `pabib-website`, domínio `pabip.com.br`) | Push na `main` que mexe no site: o job `Deploy (site)` publica o `build/` que o CI acabou de testar |
| gateway | Na infraestrutura de cada adotante | Push na `main` publica `ghcr.io/protocolo-aberto-brasileiro-integracao/pabip-gateway:sha-<7>` e `edge`. A tag `gateway-vX.Y.Z` publica `X.Y.Z`, `X.Y` e `latest`, que é o que o instalador e o `apps/gateway/docker-compose.prod.yml.example` usam |

As imagens de container (`pabip-site` e `pabip-gateway`) são multi-arch (`linux/amd64` e
`linux/arm64`), buildadas em runners nativos em paralelo e publicadas no GHCR da org.

## Site: Cloudflare Workers

A configuração do Worker está versionada em [`apps/site/wrangler.jsonc`](../apps/site/wrangler.jsonc):
só arquivos estáticos, `auto-trailing-slash`, página 404 do Docusaurus, `*.workers.dev` e
URLs de preview desligados, e `pabip.com.br` como custom domain. Os headers de segurança e o
cache dos assets ficam em [`apps/site/cloudflare/_headers`](../apps/site/cloudflare/_headers).

### Configurar (uma vez)

1. No Cloudflare, crie um **API token** com:
   - *Account* › **Workers Scripts › Edit** (ou o papel Workers Editor), só na conta do projeto;
   - *Zone* › **Workers Routes › Edit**, só na zona `pabip.com.br` (o deploy declara o custom domain).
2. No GitHub, em **Settings → Environments**, crie o environment `site-production` (proteção:
   só a branch `main`) com o secret `CLOUDFLARE_API_TOKEN`.
3. Em **Settings → Variables**, crie as variáveis do repositório `SITE_DEPLOY_ENABLED=true`,
   `CLOUDFLARE_ACCOUNT_ID` e `SITE_DOMAIN=pabip.com.br`.

Sem `SITE_DEPLOY_ENABLED=true`, o CI testa e builda o site, mas não publica.

### Como o deploy funciona

O job `Deploy (site)` do [`main.yml`](../.github/workflows/main.yml) roda depois do
`CI (site)` passar:

1. baixa o artefato `site-build` (o mesmo build que os checks aprovaram) e adiciona o `_headers`;
2. roda `wrangler deploy`, que cria uma versão nova do Worker marcada com o commit (`--tag`) e o
   link da execução do CI (`--message`);
3. confere que `https://pabip.com.br/llms.txt` é idêntico ao do artefato, ou seja, que o domínio
   já serve este build.

### Rollback

O Cloudflare guarda as versões do Worker. Para voltar à anterior:

```bash
cd apps/site && npx wrangler@4.169.0 rollback
```

Ou, no GitHub, **Re-run** do job `Deploy (site)` numa execução anterior, enquanto o artefato
existir (7 dias).

### Trocar ou adicionar domínio

Edite `routes` em `apps/site/wrangler.jsonc` e a variável `SITE_DOMAIN`. O domínio precisa ser
uma zona na mesma conta Cloudflare, e o token precisa de *Workers Routes › Edit* nela. O domínio
canônico do site (`url` em `apps/site/docusaurus.config.js`) também precisa mudar.

## Site: hospedar por conta própria (alternativa)

Para rodar o site fora do Cloudflare, em qualquer servidor com Docker, use a imagem
`ghcr.io/protocolo-aberto-brasileiro-integracao/pabip-site` e a stack em [`site/`](site/):
Caddy com TLS automático na frente do container.

```bash
cd deploy/site
cp .env.example .env              # SITE_DOMAIN e ACME_EMAIL
docker compose up -d --wait       # primeira vez, com :latest
./deploy.sh ghcr.io/protocolo-aberto-brasileiro-integracao/pabip-site@sha256:<digest>
```

O `deploy.sh` troca a imagem por digest, espera o container ficar *healthy* e volta sozinho
para a imagem anterior se não ficar. Essa stack não está ligada ao CI.

Para rodar o site localmente como em produção:

```bash
docker build -f apps/site/Dockerfile -t pabip-site .   # contexto = raiz do monorepo
docker run --rm -p 8080:8080 pabip-site                # http://localhost:8080
```

## Imagens públicas

Na primeira publicação, o GHCR cria cada pacote como **privado**. Em **Packages →
pabip-site / pabip-gateway → Package settings**, mude a visibilidade para **Public**, para que
adotantes baixem sem login.
