#!/usr/bin/env bash
# Publica um build/ do site na AWS (S3 privado + CloudFront), chamado pelo job "Deploy (site)" do CI.
# Também serve para publicar à mão, com credenciais que assumam o mesmo papel.
#
# Uso: SITE_BUCKET=... SITE_DISTRIBUTION_ID=... SITE_KVS_ARN=... scripts/deploy-aws.sh [build]
#
# Ordem pensada para nunca servir HTML que aponte para um asset ainda não enviado:
#   1. assets com hash (cache imutável), 2. demais arquivos, 3. gêmeos .md e índices .txt,
#   4. HTML (sempre revalidado), 5. redirecionamentos (build/_redirects -> key value store da
#   CloudFront Function), 6. remoção do que saiu do build, 7. invalidação do cache e espera.
set -euo pipefail

BUILD="${1:-build}"
: "${SITE_BUCKET:?}" "${SITE_DISTRIBUTION_ID:?}" "${SITE_KVS_ARN:?}"
[[ -f "$BUILD/index.html" && -f "$BUILD/_redirects" ]] || { echo "build incompleto em $BUILD" >&2; exit 1; }

DEST="s3://${SITE_BUCKET}"
REVALIDATE="public, max-age=0, must-revalidate"
sync() { aws s3 sync "$BUILD" "$DEST" --only-show-errors --no-progress "$@"; }

# 1-4: envio, sem apagar nada ainda.
sync --exclude '*' --include 'assets/*' --cache-control 'public, max-age=31536000, immutable'
sync --exclude 'assets/*' --exclude '_redirects' --exclude '*.html' --exclude '*.md' --exclude '*.txt' \
  --cache-control "$REVALIDATE"
sync --exclude '*' --include '*.md' --exclude 'assets/*' --cache-control "$REVALIDATE" \
  --content-type 'text/markdown; charset=utf-8'
sync --exclude '*' --include '*.txt' --exclude 'assets/*' --cache-control "$REVALIDATE" \
  --content-type 'text/plain; charset=utf-8'
sync --exclude '*' --include '*.html' --exclude 'assets/*' --cache-control "$REVALIDATE" \
  --content-type 'text/html; charset=utf-8'

# 5: o key value store passa a ter exatamente as regras de build/_redirects ("origem destino 301").
desired="$(awk '!/^#/ && NF >= 2 { printf "%s\t%s\n", $1, $2 }' "$BUILD/_redirects" \
  | jq -Rn '[inputs | split("\t") | {Key: .[0], Value: .[1]}]')"
current="$(aws cloudfront-keyvaluestore list-keys --kvs-arn "$SITE_KVS_ARN" --output json \
  | jq '[.Items[]? | {Key, Value}]')"
puts="$(jq -n --argjson d "$desired" --argjson c "$current" '$d - $c')"
deletes="$(jq -n --argjson d "$desired" --argjson c "$current" \
  '[$c[] | select(.Key as $k | ($d | map(.Key) | index($k)) == null) | {Key}]')"
if [[ "$puts" != "[]" || "$deletes" != "[]" ]]; then
  etag="$(aws cloudfront-keyvaluestore describe-key-value-store --kvs-arn "$SITE_KVS_ARN" --query ETag --output text)"
  aws cloudfront-keyvaluestore update-keys --kvs-arn "$SITE_KVS_ARN" --if-match "$etag" \
    --puts "$puts" --deletes "$deletes" --output text --query ItemCount >/dev/null
fi
echo "redirecionamentos: $(jq length <<<"$desired") regra(s); $(jq length <<<"$puts") gravada(s), $(jq length <<<"$deletes") removida(s)"

# 6: remove do bucket o que não está mais no build (o versionamento do bucket guarda 30 dias).
sync --delete --size-only --exclude '_redirects'

# 7: o HTML já é revalidado a cada acesso; a invalidação tira das bordas o que ficou em cache.
inv="$(aws cloudfront create-invalidation --distribution-id "$SITE_DISTRIBUTION_ID" --paths '/*' \
  --query Invalidation.Id --output text)"
aws cloudfront wait invalidation-completed --distribution-id "$SITE_DISTRIBUTION_ID" --id "$inv"
echo "ok: build publicado em $DEST, invalidação $inv concluída"
