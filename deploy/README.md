# Deploy

O PABIP é um projeto aberto e independente: nada aqui depende da infraestrutura de uma
empresa. Cada app vira uma **imagem de container** publicada no registry da própria org no
GitHub (GHCR) e roda em qualquer servidor com Docker que o projeto controle.

| App | Imagem | Como chega à produção |
|---|---|---|
| site | `ghcr.io/protocolo-aberto-brasileiro-integracao/pabip-site` | Push na `main` publica `sha-<7>` e `latest` e faz deploy no servidor do site (`deploy/site`) |
| gateway | `ghcr.io/protocolo-aberto-brasileiro-integracao/pabip-gateway` | Push na `main` publica `sha-<7>` e `edge`. A tag `gateway-vX.Y.Z` publica `X.Y.Z`, `X.Y` e `latest`, que é o que os adotantes usam (instalador e `apps/gateway/docker-compose.prod.yml.example`) |

As imagens são multi-arch (`linux/amd64` e `linux/arm64`), buildadas em runners nativos em
paralelo. O deploy usa sempre o **digest** do commit, nunca uma tag móvel.

## Site: preparar o servidor (uma vez)

Requisitos: um servidor Linux com Docker Engine e o plugin Compose, portas 80 e 443 abertas,
e o DNS do domínio (registro A/AAAA) apontando para ele.

1. Crie um usuário de deploy com acesso ao Docker e uma chave SSH só para o CI:
   ```bash
   sudo useradd -m -s /bin/bash -G docker pabip-deploy
   ssh-keygen -t ed25519 -N '' -C pabip-site-deploy -f pabip-site-deploy
   # conteúdo de pabip-site-deploy.pub -> /home/pabip-deploy/.ssh/authorized_keys
   ```
2. Crie a pasta do site e o `.env`:
   ```bash
   sudo -u pabip-deploy mkdir -p /srv/pabip-site
   # copie deploy/site/{compose.yml,Caddyfile,deploy.sh,.env.example} para lá
   cp .env.example .env   # ajuste SITE_DOMAIN e ACME_EMAIL
   ```
3. Suba pela primeira vez (`:latest`). O Caddy emite o certificado sozinho:
   ```bash
   docker compose up -d --wait
   ```
4. No GitHub, em **Settings → Environments**, crie o environment `site-production`, com
   proteção para a branch `main`, e cadastre nele:
   - secrets: `SITE_DEPLOY_SSH_KEY` (a chave privada) e `SITE_DEPLOY_KNOWN_HOSTS` (saída de
     `ssh-keyscan -t ed25519 <host>`, conferida com o fingerprint do servidor);
   - em **Settings → Variables**, as variáveis do repositório `SITE_DEPLOY_ENABLED=true`,
     `SITE_DOMAIN`, `SITE_DEPLOY_HOST`, `SITE_DEPLOY_USER` e `SITE_DEPLOY_PATH` (ex.:
     `/srv/pabip-site`).

Sem `SITE_DEPLOY_ENABLED=true`, o CI publica a imagem mas não faz deploy.

## Site: como o deploy funciona

O job `deploy-site` do [`main.yml`](../.github/workflows/main.yml) só roda depois de o CI
do site e a imagem passarem. Ele:

1. copia `compose.yml`, `Caddyfile` e `deploy.sh` do git para o servidor (o `.env` fica);
2. roda `./deploy.sh ghcr.io/…/pabip-site@sha256:<digest>`. O script grava o digest no `.env`,
   faz `pull`, sobe e espera o container ficar *healthy*. Se não ficar, volta sozinho para a
   imagem anterior e o job falha;
3. confere `https://<domínio>/healthz` e `/llms.txt`.

**Rollback:** no GitHub, abra uma execução anterior do `main.yml` e use **Re-run** no job
`Deploy (site)`, porque cada execução fixa o digest do seu commit. Ou rode no servidor
`./deploy.sh ghcr.io/…/pabip-site@sha256:<digest>`.

## Imagens públicas

Na primeira publicação, o GHCR cria cada pacote como **privado**. Em **Packages →
pabip-site / pabip-gateway → Package settings**, mude a visibilidade para **Public**, para
que o servidor do site e os adotantes do gateway baixem sem login.

## Rodar o site localmente como em produção

```bash
docker build -f apps/site/Dockerfile -t pabip-site .   # contexto = raiz do monorepo
docker run --rm -p 8080:8080 pabip-site                # http://localhost:8080
```
