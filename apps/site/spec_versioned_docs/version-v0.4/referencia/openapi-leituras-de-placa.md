---
title: "Referência OpenAPI: recebendo leituras de placa (Ente Público)"
sidebar_label: "OpenAPI · Leituras de placa"
pagination_label: "OpenAPI · Leituras de placa"
description: "Referência OpenAPI dos endpoints usados para receber leituras de placa."
normative: false
---

<!-- Gerado por site/scripts/split-protocolo.mjs a partir de PROTOCOLO.md. Não editar. -->

# Referência OpenAPI: recebendo leituras de placa (Ente Público)

Referência gerada a partir de `swagger/pabip-recebendo-leituras-de-placa.openapi.yaml` (OpenAPI 3.0.3, `x-protocol-version: v0.4`, `X-API-Version: 1`). Ela descreve, na ótica do **Ente Público**, os endpoints do perfil `image-analytics-plates`: o webhook que você expõe e os endpoints opcionais do Ente Privado que você consome.

Esta página é **informativa**: o contrato normativo está nas seções linkadas em cada linha. Em caso de diferença, vale a Especificação.

| Método e caminho | Quem expõe | Escopo | Respostas | Resumo | Seções |
| --- | --- | --- | --- | --- | --- |
| `POST /image-analytics/events` | Ente Público (você) | `image-analytics:plate:write` | 202, 400, 401, 403, 409, 413, 429 | Recebe um batch de leituras de placa (webhook) | [3.3 Ente Privado → Ente Público: publicação autenticada por API key](../eixo-1/publicacao.md#sec-3-3) · [6.1 Transporte](../eixo-4/transporte.md#sec-6-1) · [6.2 Envelope em batch](../eixo-4/envelope-e-evento.md#sec-6-2) · [6.3 Schema do evento individual](../eixo-4/envelope-e-evento.md#sec-6-3) · [6.4 Esquema de data por batchType](../eixo-4/dados-por-batchtype.md#sec-6-4) |
| `GET /image-analytics/{eventId}` | Ente Privado | `image-analytics:plate:read` | 200, 401, 403, 404, 429 | Consulta o detalhe enriquecido de um evento (opcional) | [3.2 Ente Público → Ente Privado: consumo autenticado por API key](../eixo-1/consumo.md#sec-3-2) · [6.5 Endpoint de detalhe de evento](../eixo-4/detalhe-do-evento.md#sec-6-5) |
| `GET /sensor-nodes` | Ente Privado | `sensor-node:camera:read` | 200, 401, 403, 429 | Lista o manifesto de sensor nodes (opcional) | [3.2 Ente Público → Ente Privado: consumo autenticado por API key](../eixo-1/consumo.md#sec-3-2) · [4.1 Endpoints](../eixo-2/endpoints.md#sec-4-1) · [4.2 Payload da listagem](../eixo-2/payload.md#sec-4-2) · [4.4 Estrutura de address](../eixo-2/payload.md#sec-4-4) |
| `GET /sensor-nodes/{id}` | Ente Privado | `sensor-node:camera:read` | 200, 401, 403, 404, 429 | Resolve um sensor node específico (opcional) | [3.2 Ente Público → Ente Privado: consumo autenticado por API key](../eixo-1/consumo.md#sec-3-2) · [4.3 Payload do detalhe](../eixo-2/payload.md#sec-4-3) · [4.4 Estrutura de address](../eixo-2/payload.md#sec-4-4) |

Schemas: `PlateBatchEnvelope`, `PlateEvent`, `PlateData`, `PlateDataDetail`, `PlateEventDetail`, `ContextEvidence`, `Address`, `SensorNode`, `SensorNodePage`, `BatchAccepted`, `ProblemDetails`. Os erros usam `ProblemDetails`; a lista completa de `type` está no [Catálogo de erros](./erros.md).

## Usar a referência

- Navegue e experimente as operações no [Swagger UI](/docs/ferramentas/swagger-ui).
- [Baixe o arquivo OpenAPI (.yaml)](pathname:///api/pabip-recebendo-leituras-de-placa.openapi.yaml) para gerar clientes ou validar payloads.
- A cópia publicada traz em `servers` apenas os placeholders `ente-publico.tld` e `ente-privado.tld`: troque pelo host real de cada parte.

Os eixos de Vídeo e Contrapartida ainda não têm arquivo OpenAPI publicado.
