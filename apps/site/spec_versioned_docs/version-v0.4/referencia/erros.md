---
title: "Catálogo de erros do protocolo"
sidebar_label: "Catálogo de erros"
pagination_label: "Catálogo de erros"
description: "Todos os tipos de erro (Problem Details) citados na especificação, com a seção dona."
normative: false
---

<!-- Gerado por site/scripts/split-protocolo.mjs a partir de PROTOCOLO.md. Não editar. -->

# Catálogo de erros do protocolo

Catálogo **gerado** a partir do PROTOCOLO.md (script `derive-errors`): reúne cada `type` de erro citado na especificação, com o status HTTP, quando ocorre e a seção dona. Não edite esta página; em caso de dúvida, vale o texto da seção linkada.

Todos os `type` ficam sob `https://protocolo-nacional.dev/problems/` e seguem o formato Problem Details descrito em [1.4 Erros](../base/erros.md#sec-1-4). Cada linha une todas as citações do mesmo `type`, na grafia literal da fonte.

| `type` | HTTP | Quando | Seção dona |
| --- | --- | --- | --- |
| `batch_already_processed` | 409 | §6.1: `batchId` já recebido e processado (idempotência). | [6.1 Transporte](../eixo-4/transporte.md#sec-6-1) |
| `event-expired` | 404 | §6.5: evento existiu mas foi removido pela política de retenção do ente privado (§8.1). | [6.5 Endpoint de detalhe de evento](../eixo-4/detalhe-do-evento.md#sec-6-5) |
| `event-not-found` | 404 | §6.5: `{eventId}` nunca existiu (ID inválido, grafia incorreta). | [6.5 Endpoint de detalhe de evento](../eixo-4/detalhe-do-evento.md#sec-6-5) |
| `insufficient_scope` | 403 | §6.1: Token válido mas sem o escopo de escrita coerente com o `batchType`. | [6.1 Transporte](../eixo-4/transporte.md#sec-6-1) |
| `insufficient-scope` | 403 | §1.4: Exemplo do formato Problem Details. · §5.2: API key sem o escopo aplicável recebe `403` com este `type` indicando o escopo exigido. | [1.4 Erros](../base/erros.md#sec-1-4) · [5.2 Endpoints](../eixo-3/sessao-de-playback.md#sec-5-2) |
| `invalid_api_key` | 401 | §3.2: `X-API-Key` ausente, desconhecida ou inválida. · §6.1: `X-API-Key` ausente, inválida ou revogada. | [3.2 Ente Público → Ente Privado: consumo autenticado por API key](../eixo-1/consumo.md#sec-3-2) · [6.1 Transporte](../eixo-4/transporte.md#sec-6-1) |
| `invalid_envelope` | 400 | §6.1: Envelope malformado, campos ausentes, `batchCount` ≠ `events.length`, mistura de tipos. | [6.1 Transporte](../eixo-4/transporte.md#sec-6-1) |
| `invalid_request` | 400 | §3.2: Requisição malformada, header ausente. | [3.2 Ente Público → Ente Privado: consumo autenticado por API key](../eixo-1/consumo.md#sec-3-2) |
| `key_disabled` | 403 | §3.2: Key existe mas foi revogada/suspensa. | [3.2 Ente Público → Ente Privado: consumo autenticado por API key](../eixo-1/consumo.md#sec-3-2) |
| `payload_too_large` | 413 | §6.1: Payload máximo (ver a seção). · §6.1: Payload excede 1 MB. | [6.1 Transporte](../eixo-4/transporte.md#sec-6-1) |
| `rate_limited` | 429 | §3.2: Tentativas que excedam o limite recebem `429` com header `Retry-After` indicando segundos até liberação. O `type` do Problem Details é este `type`. · §3.2: Limite de tentativas excedido (ver acima). · §4.1: Rate limit (ver a seção). · §4.3: Rate limit (ver a seção). · §5.2: Rate limit (ver a seção). · §5.3: Rate limit (ver a seção). · §6.1: Throughput excede limite do ente privado; header `Retry-After`. · §6.5: Rate limit (ver a seção). | [3.2 Ente Público → Ente Privado: consumo autenticado por API key](../eixo-1/consumo.md#sec-3-2) · [4.1 Endpoints](../eixo-2/endpoints.md#sec-4-1) · [4.3 Payload do detalhe](../eixo-2/payload.md#sec-4-3) · [5.2 Endpoints](../eixo-3/sessao-de-playback.md#sec-5-2) · [5.3 Catálogo de descoberta (`recordings`)](../eixo-3/catalogo.md#sec-5-3) · [6.1 Transporte](../eixo-4/transporte.md#sec-6-1) · [6.5 Endpoint de detalhe de evento](../eixo-4/detalhe-do-evento.md#sec-6-5) |
| `recordings-unavailable` | 404 | §5.3: sensor node existe, mas não há clips disponíveis (ex.: câmera offline há mais que a retenção). | [5.3 Catálogo de descoberta (`recordings`)](../eixo-3/catalogo.md#sec-5-3) |
| `sensor-node-not-found` | 404 | §4.3: 404 normativo (ver a seção). · §5.3: `{id}` não corresponde a nenhum sensor node. | [4.3 Payload do detalhe](../eixo-2/payload.md#sec-4-3) · [5.3 Catálogo de descoberta (`recordings`)](../eixo-3/catalogo.md#sec-5-3) |

13 tipos de erro, 24 citações na fonte.

:::warning[Grafias mistas na fonte (achado A-01)]

A especificação usa `type` com hífen (`event-expired`, `event-not-found`, `insufficient-scope`, `recordings-unavailable`, `sensor-node-not-found`) e com underscore (`batch_already_processed`, `insufficient_scope`, `invalid_api_key`, `invalid_envelope`, `invalid_request`, `key_disabled`, `payload_too_large`, `rate_limited`).

O mesmo erro aparece nas duas grafias: `insufficient-scope` × `insufficient_scope`. O catálogo preserva as duas como estão na fonte; a padronização é decisão do dono do protocolo (D-07).

:::
