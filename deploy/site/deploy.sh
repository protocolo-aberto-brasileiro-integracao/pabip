#!/usr/bin/env bash
# Troca a imagem do site por uma referência imutável e espera o container ficar saudável.
# Uso (no servidor, dentro desta pasta): ./deploy.sh ghcr.io/<org>/pabip-site@sha256:<digest>
# Chamado pelo job deploy-site do CI via SSH; também serve para rollback manual.
set -euo pipefail
cd "$(dirname "$0")"

REF="${1:?uso: ./deploy.sh <imagem@sha256:digest>}"
[[ "$REF" =~ ^[a-z0-9.:/_-]+@sha256:[a-f0-9]{64}$ ]] || { echo "referência precisa ser imagem@sha256:<digest>: $REF" >&2; exit 1; }
[[ -f .env ]] || { echo ".env não encontrado: crie a partir de .env.example" >&2; exit 1; }

PREVIOUS="$(sed -n 's/^SITE_IMAGE_REF=//p' .env)"
set_ref() {
  if grep -q '^SITE_IMAGE_REF=' .env; then sed -i.bak "s|^SITE_IMAGE_REF=.*|SITE_IMAGE_REF=$1|" .env && rm -f .env.bak
  else printf 'SITE_IMAGE_REF=%s\n' "$1" >> .env; fi
}

set_ref "$REF"
if docker compose pull site && docker compose up -d --wait --wait-timeout 120 site proxy; then
  echo "site no ar com $REF"
  docker image prune -f >/dev/null || true  # só imagens sem tag (versões antigas)
  exit 0
fi

echo "deploy falhou; voltando para ${PREVIOUS:-a imagem anterior}" >&2
set_ref "$PREVIOUS"
docker compose up -d --wait --wait-timeout 120 site proxy || true
exit 1
