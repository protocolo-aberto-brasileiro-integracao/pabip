---
title: "Eixo 2 — Sensor Nodes: endpoints e paginação"
sidebar_label: "Endpoints e paginação"
pagination_label: "Endpoints e paginação"
description: "Endpoints de listagem e detalhe de sensor nodes e regras de paginação."
normative: true
---

<!-- Gerado por site/scripts/split-protocolo.mjs a partir de PROTOCOLO.md. Não editar. -->

# Eixo 2 — Sensor Nodes: endpoints e paginação

## 4. Eixo 2 — Sensor Nodes (Pontos de Sensoriamento) {#sec-4}

Sensor nodes são unidades de captura/sensoriamento. Na v1, o único tipo
normatizado é `camera`. Outros tipos (drones, alarmes sonoros, sensores
Verisure, etc.) ficam fora do escopo desta versão.

O termo é deliberadamente **genérico — "sensor node", não "câmera"**. O protocolo é desenhado para expandir a outras fontes de sensoriamento (alarmes, sensores sonoros, presença) sem reescrever o eixo: o que muda entre tipos é o `nodeType` e as `capabilities`, não a estrutura do nó. Tratar o nó como sensor desde já evita um acoplamento à câmera que custaria caro ao adicionar o próximo tipo.

## 4.1 Endpoints {#sec-4-1}

```
GET /sensor-nodes                              → lista paginada (payload enxuto)
GET /sensor-nodes/{id}                         → detalhe (payload rico)
```

A listagem aceita filtros por `nodeType` e demais campos do contrato (cidade,
estado, capabilities, etc.).

### Paginação

`GET /sensor-nodes` é paginado por página (não por cursor).

Query params:

| Param      | Default | Restrição      | Descrição                                                |
| ---------- | ------- | -------------- | -------------------------------------------------------- |
| `page`     | `1`     | inteiro ≥ 1    | Número da página (1-indexed).                            |
| `pageSize` | `100`   | inteiro 1..500 | Tamanho da página. Entes Privados DEVEM aceitar até 500. |

Envelope da resposta:

```json
{
  "items": [ ... ],
  "page": 1,
  "pageSize": 100,
  "total": 16500,
  "totalPages": 165
}
```

**Rate limit.** O ente privado DEVE aplicar limite de **60 req/min por API key**.
Excedentes recebem `429` com `type` `https://protocolo-nacional.dev/problems/rate_limited`
e header `Retry-After`.
