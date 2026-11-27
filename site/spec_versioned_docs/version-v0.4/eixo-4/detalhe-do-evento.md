---
title: "Endpoint de detalhe de evento"
sidebar_label: "Detalhe do evento"
pagination_label: "Detalhe do evento"
description: "Endpoint que devolve o detalhe enriquecido de um evento de analítico."
normative: true
hide_title: true
merge_title: true
---

<!-- Gerado por site/scripts/split-protocolo.mjs a partir de PROTOCOLO.md. Não editar. -->

## 6.5 Endpoint de detalhe de evento {#sec-6-5}

```
GET /image-analytics/{eventId}
```

ID na rota (não query param). O acesso é sempre por ID, derivado de um evento
previamente recebido. O endpoint é **genérico para qualquer evento** — serve tanto a
`plate` quanto a `face`.

**Resposta:**

A estrutura da resposta é **idêntica para qualquer tipo de evento**; o que muda é o
conteúdo de `data`, que é preenchido de **duas formas diferentes** conforme o
`batchType` (`plate` ou `face`). O exemplo abaixo usa `batchType: plate`; ambas as
formas de `data` no detalhe estão descritas em **"`data` no detalhe"**, logo adiante.

```json
{
  "eventId": "a1b2c3d4-...",
  "eventTime": "2026-05-08T14:00:00-03:00",
  "sensorNodeId": "uuid-camera",
  "partnerName": "Gabriel Tecnologia",
  "latitude": -22.9528,
  "longitude": -43.2076,
  "batchType": "plate",
  "evidenceUrl": "https://...crop.jpg",
  "contextEvidence": {
    "url": "https://...context.jpg",
    "detectionBoxX1": 812,
    "detectionBoxY1": 540,
    "detectionBoxX2": 1004,
    "detectionBoxY2": 631
  },
  "address": {
    "streetAddress": "...",
    "ibgeCityCode": "3304557",
    "...": "..."
  },
  "data": {
    "plate": "ABC1D23",
    "confidence": 0.97,
    "vehicleColor": "preto",
    "vehicleType": "carro",
    "vehicleBrand": "fiat",
    "vehicleModel": "uno",
    "vehicleManufactureYear": 2018,
    "vehicleModelYear": 2019
  }
}
```

Campos planos na raiz, somando ao envelope do evento:

| Campo                | Tipo   | Descrição                                                                                                           |
| -------------------- | ------ | ------------------------------------------------------------------------------------------------------------------- |
| `batchType`          | string | Tipo do `data`, herdado do batch original (ver [§6.3](./envelope-e-evento.md#sec-6-3)).                                                               |
| `partnerName`        | string | Nome do parceiro (Ente Privado). Já recebido no envelope ([§6.3](./envelope-e-evento.md#sec-6-3)); repetido aqui por completude. |
| `evidenceUrl`        | string | Crop em alta resolução (placa ou rosto). Já recebido no envelope ([§6.3](./envelope-e-evento.md#sec-6-3)); repetido aqui por completude.              |
| `contextEvidence`    | object | Frame mais aberto da cena + a localização da detecção nele (ver abaixo). Opcional, mas íntegro quando presente. **Exclusivo do detalhe.** |
| `address`            | object | Endereço completo, mesma estrutura usada em [§4.4](../eixo-2/payload.md#sec-4-4). **Exclusivo do detalhe.**                                         |

**Objeto `contextEvidence`.** O frame de contexto e a localização da detecção nele
viajam juntos em um único objeto **opcional**. Ou o objeto está ausente, ou está
presente **íntegro** — não há campo "obrigatório só se outro existir". Quando
presente, ele traz o frame mais aberto da cena (`url`) e os quatro cantos
`detectionBox*` que localizam a detecção (placa **ou** rosto) dentro desse frame —
sem os quais uma cena ampla com múltiplas placas/faces seria ambígua. Os cantos são
**coordenadas em pixels absolutos** (estilo Pascal VOC) dentro de `url`; as dimensões
da imagem são obtidas da própria `url` ao carregá-la, então não trafegam aqui:

```json
"contextEvidence": {
  "url": "https://...context.jpg",
  "detectionBoxX1": 812,
  "detectionBoxY1": 540,
  "detectionBoxX2": 1004,
  "detectionBoxY2": 631
}
```

| Campo            | Tipo    | Obrigatório | Descrição                                                           |
| ---------------- | ------- | ----------- | ------------------------------------------------------------------- |
| `url`            | string  | sim         | Frame mais aberto da cena, pré-assinado (ver pré-assinatura abaixo).|
| `detectionBoxX1` | integer | sim         | Coordenada X do canto superior-esquerdo da detecção, em pixels.     |
| `detectionBoxY1` | integer | sim         | Coordenada Y do canto superior-esquerdo da detecção, em pixels.     |
| `detectionBoxX2` | integer | sim         | Coordenada X do canto inferior-direito da detecção, em pixels.      |
| `detectionBoxY2` | integer | sim         | Coordenada Y do canto inferior-direito da detecção, em pixels.      |

**`data` no detalhe.** O conteúdo de `data` no detalhe segue o `batchType` do evento —
preenchido de uma das **duas formas** abaixo:

**`batchType: plate`** — o `data` do detalhe acrescenta os **metadados de veículo**
(todos opcionais — nem sempre o OCR os infere), que não viajam no primeiro envio ([§6.4](./dados-por-batchtype.md#sec-6-4)):

| Campo                    | Obrigatório | Descrição                                           |
| ------------------------ | ----------- | --------------------------------------------------- |
| `vehicleColor`           | não         | Cor predominante do veículo, em texto livre.        |
| `vehicleType`            | não         | Tipo do veículo (ex.: `carro`, `moto`, `caminhão`). |
| `vehicleBrand`           | não         | Marca/fabricante.                                   |
| `vehicleModel`           | não         | Modelo.                                             |
| `vehicleManufactureYear` | não         | Ano de fabricação (inteiro de 4 dígitos).           |
| `vehicleModelYear`       | não         | Ano modelo (inteiro de 4 dígitos).                  |

**`batchType: face`** — o `data` do detalhe permanece `{ confidence }`
([§6.4](./dados-por-batchtype.md#sec-6-4)); faces não acrescentam metadados de `data` no detalhe. O enriquecimento
da face vem nos campos de raiz do detalhe: o objeto **`contextEvidence`** — o frame de
contexto mais aberto (`url`), sobre o qual o Ente Público pode rodar analíticos
adicionais (cor de roupa, porte, etc.), com os cantos `detectionBox*` que localizam o
rosto na cena — e o **`address`** completo. Esses campos só existem no detalhe; é o que dá ao Ente
Público motivo concreto para consultar o endpoint de detalhe também no caso de
faces, e não apenas para placas.

- As URLs de evidência (`evidenceUrl` e `contextEvidence.url`) DEVEM ser pré-assinadas
  (TTL ≤ 5 min, single-use), seguindo o mesmo contrato de pré-assinatura usado para a
  `streamUrl` em [§5.2](../eixo-3/sessao-de-playback.md#sec-5-2).
- O escopo necessário é `image-analytics:plate:read` (eventos de placa) ou
  `image-analytics:face:read` (eventos de face), conforme o `batchType`.
- **Auditoria obrigatória.** O ente privado DEVE registrar log de acesso de cada
  requisição a este endpoint, contendo no mínimo: identificador da API key (um
  derivado, nunca o valor da key), `eventId` requisitado, timestamp e resultado.
  Esse registro fecha o ciclo de feedback entre ente privado e ente público.

**404 normativo, dois `type` distintos.** O ente privado DEVE diferenciar:

- `https://protocolo-nacional.dev/problems/event-not-found` — `{eventId}` nunca existiu
  (ID inválido, grafia incorreta).
- `https://protocolo-nacional.dev/problems/event-expired` — evento existiu mas foi removido
  pela política de retenção do ente privado ([§8.1](../transversais/lgpd.md#sec-8-1)).

Cliente usa o `type` para decidir entre "checar a origem do ID" e "aceitar a
perda do dado".

**Rate limit.** 50 req/min por API key. Excedentes recebem `429` com `type`
`https://protocolo-nacional.dev/problems/rate_limited` e header `Retry-After`.
