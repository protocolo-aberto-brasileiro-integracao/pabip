# Deploy

O PABIP é um projeto aberto: a norma, o código e as imagens são públicos e podem ser
hospedados por qualquer um. O site oficial (`pabip.org.br`) é hospedado pela Gabriel, em conta
AWS dela, para o Instituto Cobogó; o registry das imagens é o GHCR da própria org.

| App | Onde roda | Como chega à produção |
|---|---|---|
| site | AWS: bucket S3 privado atrás do CloudFront, domínio `pabip.org.br` (`www.pabip.org.br` redireciona para ele; `pabip.com.br` também, quando a transferência do domínio ao Instituto terminar) | Push na `main` que mexe no site: o job `Deploy (site)` publica o `build/` que o CI acabou de testar |
| gateway | Na infraestrutura de cada adotante | Push na `main` publica `ghcr.io/protocolo-aberto-brasileiro-integracao/pabip-gateway:sha-<7>` e `edge`. A tag `gateway-vX.Y.Z` publica `X.Y.Z`, `X.Y` e `latest`, que é o que o instalador e o `apps/gateway/docker-compose.prod.yml.example` usam |

As imagens de container (`pabip-site` e `pabip-gateway`) são multi-arch (`linux/amd64` e
`linux/arm64`), buildadas em runners nativos em paralelo e publicadas no GHCR da org.

## Site: AWS (S3 + CloudFront)

A infraestrutura (bucket, distribuição, certificados, DNS e o papel de deploy) é mantida em
Terraform pela Gabriel, fora deste repositório. O que o site precisa dela fica aqui:

- **Headers:** HSTS, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`,
  `Referrer-Policy: strict-origin-when-cross-origin` e `Permissions-Policy`, os mesmos do
  [`Caddyfile`](../apps/site/Caddyfile) da imagem.
- **URLs:** `/rota` serve `rota.html`; `/rota/` e `/rota.html` redirecionam para `/rota`; o que
  não existe responde 404 com a página 404 do Docusaurus.
- **Redirecionamentos:** os de [`redirects.mjs`](../apps/site/redirects.mjs) viram
  `build/_redirects` no build e o deploy os grava no key value store da CloudFront Function, que
  responde 301 antes de servir qualquer arquivo.
- **Cache:** `assets/*` (nome com hash) é imutável; todo o resto é revalidado a cada acesso.

### Configurar (uma vez)

No GitHub, no environment `site-production` (proteção: só a branch `main`), crie as variáveis
`AWS_DEPLOY_ROLE_ARN`, `SITE_BUCKET`, `SITE_DISTRIBUTION_ID` e `SITE_KVS_ARN` (saídas do
Terraform) e, no repositório, `SITE_DEPLOY_ENABLED=true` e `SITE_DOMAIN=pabip.org.br`. Não há
segredo: o job assume o papel por OIDC do GitHub, e o papel só aceita este repositório e este
environment.

Sem `SITE_DEPLOY_ENABLED=true`, o CI testa e builda o site, mas não publica.

### Como o deploy funciona

O job `Deploy (site)` do [`main.yml`](../.github/workflows/main.yml) roda depois do
`CI (site)` passar:

1. baixa o artefato `site-build` (o mesmo build que os checks aprovaram);
2. roda [`apps/site/scripts/deploy-aws.sh`](../apps/site/scripts/deploy-aws.sh): envia assets,
   arquivos e HTML ao bucket nessa ordem, sincroniza os redirecionamentos, apaga o que saiu do
   build e invalida o cache do CloudFront;
3. confere que `https://pabip.org.br/llms.txt` é idêntico ao do artefato, ou seja, que o domínio
   já serve este build.

### Rollback

**Re-run** do job `Deploy (site)` numa execução anterior, enquanto o artefato existir (7 dias),
ou um revert na `main`. O bucket é versionado: as versões anteriores dos arquivos ficam 30 dias.

## Site: hospedar por conta própria (alternativa)

Para rodar o site em qualquer servidor com Docker, use a imagem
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
