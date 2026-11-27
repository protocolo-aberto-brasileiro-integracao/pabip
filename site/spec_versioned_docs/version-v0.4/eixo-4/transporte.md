---
title: "Eixo 4 — Analíticos de Imagem: transporte"
sidebar_label: "Transporte"
pagination_label: "Transporte"
description: "Transporte de eventos de analíticos de imagem do Ente Privado para o Ente Público."
normative: true
---

<!-- Gerado por site/scripts/split-protocolo.mjs a partir de PROTOCOLO.md. Não editar. -->

# Eixo 4 — Analíticos de Imagem: transporte

## 6. Eixo 4 — Analíticos de Imagem {#sec-6}

Este eixo trata de analíticos extraídos de imagens — sejam elas imagens estáticas
ou frames de vídeo. Cobre captura por câmeras de vídeo, câmeras estáticas
estilo Flock e, no futuro, outras modalidades de mídia analisada.

## 6.1 Transporte {#sec-6-1}

O PABIP normatiza apenas o sentido **ente privado → ente público** via webhook:

```http
POST /image-analytics/events HTTP/1.1
Host: ente-publico.tld
Content-Type: application/json
X-API-Version: 1
X-API-Key: <api-key>
```

Autenticação segue o modelo de API key ([§3.3](../eixo-1/publicacao.md#sec-3-3)). A key DEVE ter escopo de escrita
coerente com o `batchType` do envelope (`image-analytics:plate:write` ou
`image-analytics:face:write`, [§3.4](../eixo-1/escopos.md#sec-3-4)).

**Resposta de sucesso.** Aceitação é **all-or-nothing**: o ente público valida o
envelope e responde `202 Accepted` com body mínimo, ou rejeita o batch inteiro
com `4xx`.

```json
{
  "batchId": "uuid-batch",
  "acceptedCount": 80
}
```

`acceptedCount` DEVE refletir o número de eventos aceitos no batch — que, pelo
all-or-nothing, é o total de eventos do envelope. Processamento dos eventos
individuais ocorre após o `202`; disponibilidade em
`GET /image-analytics/{eventId}` é assíncrona e este protocolo NÃO prescreve a
latência entre aceitação e disponibilidade.

**Throughput mínimo (normativo).** Por ente privado autenticado, o ente público DEVE
suportar:

- **100 req/s sustentado.**
- **300 req/s em pico (rajadas).**

Excedentes podem ser rejeitados com `429` (ver taxonomia abaixo). Com batches
de até 500 eventos, esse mínimo cobre confortavelmente cardinalidades na ordem
de 100M+ eventos/mês.

**Payload máximo.** O ente público DEVE aceitar payloads de até **1 MB** por
requisição. Excedentes recebem `413` com `type`
`https://protocolo-nacional.dev/problems/payload_too_large`. (Justificativa: um batch
realista de 500 eventos `plate` com todos os campos opcionais preenchidos
ocupa ~250 KB; 1 MB oferece folga para evolução aditiva de schema.)

**Timeout do ente privado.** O ente privado DEVE configurar timeout de **10 segundos**
para a requisição. Após esse tempo sem resposta, a tentativa é considerada
falha e entra no fluxo de retry abaixo.

**Política de retry do ente privado.** Em caso de `5xx`, `429` ou timeout, o ente privado
DEVE aplicar exponential backoff com jitter ±25%:

| Tentativa | Espera base | Janela com jitter |
| --------- | ----------- | ----------------- |
| 1ª retry  | 1s          | 0.75s – 1.25s     |
| 2ª retry  | 2s          | 1.5s – 2.5s       |

Máximo 2 retries (3 envios contando o original). O teto deliberadamente baixo
evita que, sob indisponibilidade do ente público, uma frota de entes privados insista
muitas vezes sobre a mesma requisição e congestione a fila do ente público.
Idempotência é garantida
pela dupla camada `batchId`/`eventId` documentada em [§6.2](./envelope-e-evento.md#sec-6-2) — reenviar com o
mesmo `batchId` é seguro e DEVE preservar os identificadores originais.

**Taxonomia de erros canônica.** Todos sob `https://protocolo-nacional.dev/problems/`:

| `type`                    | HTTP status | Quando                                                                                  |
| ------------------------- | ----------- | --------------------------------------------------------------------------------------- |
| `invalid_envelope`        | 400         | Envelope malformado, campos ausentes, `batchCount` ≠ `events.length`, mistura de tipos. |
| `invalid_api_key`         | 401         | `X-API-Key` ausente, inválida ou revogada.                                              |
| `insufficient_scope`      | 403         | Token válido mas sem o escopo de escrita coerente com o `batchType`.                    |
| `batch_already_processed` | 409         | `batchId` já recebido e processado (idempotência).                                      |
| `payload_too_large`       | 413         | Payload excede 1 MB.                                                                    |
| `rate_limited`            | 429         | Throughput excede limite do ente privado; header `Retry-After`.                         |
