---
title: "Envelope em batch e schema do evento individual"
sidebar_label: "Envelope e evento"
pagination_label: "Envelope e evento"
description: "Envelope de batch, idempotência e campos do evento individual."
normative: true
---

<!-- Gerado por site/scripts/split-protocolo.mjs a partir de PROTOCOLO.md. Não editar. -->

# Envelope em batch e schema do evento individual

## 6.2 Envelope em batch {#sec-6-2}

```json
{
  "batchId": "uuid-batch",
  "batchTime": "2026-05-08T14:00:00-03:00",
  "batchCount": 80,
  "batchType": "plate",
  "events": [ ... ]
}
```

| Campo        | Tipo     | Obrigatório | Descrição                                                             |
| ------------ | -------- | ----------- | --------------------------------------------------------------------- |
| `batchId`    | UUID v7  | sim         | Identificador único e estável do batch. Reentregas DEVEM preservá-lo. |
| `batchTime`  | ISO 8601 | sim         | Instante de publicação do batch, com timezone explícito.              |
| `batchCount` | integer  | sim         | Número de eventos em `events`. DEVE estar entre 1 e 500.              |
| `batchType`  | string   | sim         | Tipo único dos eventos do batch. Valores na v1: `plate`, `face`.      |
| `events`     | array    | sim         | Lista de eventos individuais. Cardinalidade entre 1 e 500.            |

- **Batches são homogêneos:** todos os eventos de um batch DEVEM ter o mesmo
  tipo, declarado em `batchType`. Misturar tipos no mesmo batch é violação.
- **Idempotência em dupla camada:** o ente público DEVE deduplicar por `eventId` E
  por `batchId`. Reentregas DEVEM preservar ambos os identificadores. Isto
  protege contra reentrega de batch inteiro e contra reentrega evento-a-evento.
- **Evolução aditiva de `data`:** mudanças no schema de `data` para um
  `batchType` existente DEVEM ser aditivas (novos campos opcionais). Remover
  ou renomear campos, ou alterar tipos, é considerado breaking change e exige
  bump de `X-API-Version`. Esta regra elimina a necessidade de versionar
  `batchType` em si.

## 6.3 Schema do evento individual {#sec-6-3}

```json
{
  "eventId": "a1b2c3d4-e5f6-4789-9012-3456789abcde",
  "eventTime": "2026-05-08T14:00:00-03:00",
  "sensorNodeId": "uuid-camera",
  "partnerName": "Gabriel Tecnologia",
  "latitude": -22.9528,
  "longitude": -43.2076,
  "evidenceUrl": "https://...crop.jpg",
  "data": { "...": "específico do batchType" }
}
```

| Campo          | Tipo     | Obrigatório | Descrição                                                                                                                                                    |
| -------------- | -------- | ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `eventId`      | UUID v7  | sim         | Identificador único e estável do evento.                                                                                                                     |
| `eventTime`    | ISO 8601 | sim         | Instante em que o evento foi detectado, com timezone explícito.                                                                                              |
| `sensorNodeId` | UUID     | sim         | Nó que originou o evento (mesma referência do manifesto em [§4](../eixo-2/endpoints.md#sec-4)).                                                                                              |
| `partnerName`  | string   | sim         | Nome do parceiro (Ente Privado) que originou o evento. Permite ao Ente Público atribuir a detecção à rede de origem. |
| `latitude`     | number   | sim         | WGS84 do nó. Sobe à raiz por ser propriedade estável (do sensor, não do evento).                                                                             |
| `longitude`    | number   | sim         | WGS84 do nó.                                                                                                                                                 |
| `evidenceUrl`  | string   | sim         | Crop em alta resolução (placa ou rosto). Evidência primária, pré-assinada.                                                                                   |
| `data`         | object   | sim         | Conteúdo específico do `batchType` do envelope (ver [§6.4](./dados-por-batchtype.md#sec-6-4) para `plate`).                                                                                      |

**Catálogo de `batchType` previsto:**

| `batchType` | Significado                         | Status na v1.0 |
| ----------- | ----------------------------------- | -------------- |
| `plate`     | Leitura de placa ([§6.4](./dados-por-batchtype.md#sec-6-4))             | Normativo      |
| `face`      | Detecção facial (sem identificação) | Normativo      |
