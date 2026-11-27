---
title: "Payload da listagem, do detalhe e estrutura de address"
sidebar_label: "Payload e endereço"
pagination_label: "Payload e endereço"
description: "Campos da listagem e do detalhe de sensor nodes e estrutura do endereço."
normative: true
---

<!-- Gerado por site/scripts/split-protocolo.mjs a partir de PROTOCOLO.md. Não editar. -->

# Payload da listagem, do detalhe e estrutura de `address`

## 4.2 Payload da listagem {#sec-4-2}

Cada item dentro de `items` retornado por `GET /sensor-nodes` DEVE expor:

| Campo          | Tipo     | Descrição                                                  |
| -------------- | -------- | ---------------------------------------------------------- |
| `id`           | UUID     | Identificador estável do nó                                |
| `nodeType`     | string   | Tipo do nó. Na v1, apenas `camera`                         |
| `title`        | string   | Nome de exibição                                           |
| `latitude`     | number   | WGS84                                                      |
| `longitude`    | number   | WGS84                                                      |
| `address`      | object   | Endereço estruturado (ver [§4.4](#sec-4-4))                            |
| `capabilities` | string[] | Subset de `[live, recorded, lpr, facial]` declarado por nó |
| `partnerName`  | string   | Nome do parceiro (Ente Privado) que opera o nó             |

O Ente Público DEVE persistir `partnerName`, pois é a base para atribuir a
contrapartida ([§7](../eixo-5/contrapartida.md#sec-7)) à rede de origem.

Os valores possíveis em `capabilities`:

| Valor      | Significado                                                   |
| ---------- | ------------------------------------------------------------- |
| `live`     | O nó serve stream HLS ao vivo (Eixo 3).                       |
| `recorded` | O nó tem histórico HLS VOD + catálogo de descoberta (Eixo 3). |
| `lpr`      | O nó produz eventos `plate` (Eixo 4).                         |
| `facial`   | O nó produz eventos `face` (Eixo 4).                          |

## 4.3 Payload do detalhe {#sec-4-3}

`GET /sensor-nodes/{id}` retorna o mesmo conjunto de campos da listagem.

**404 normativo.** Quando `{id}` não corresponde a nenhum sensor node, o ente privado
DEVE responder `404` com `type`
`https://protocolo-nacional.dev/problems/sensor-node-not-found` (mesmo `type` usado em [§5.3](../eixo-3/catalogo.md#sec-5-3),
para uniformidade entre eixos).

**Cache HTTP.** O ente privado DEVE responder com
`Cache-Control: private, max-age=1800` (30 min). Item por ID muda raramente;
cliente pode reutilizar a resposta dentro desta janela.

**Rate limit.** 120 req/min por API key. Excedentes recebem `429` com `type`
`https://protocolo-nacional.dev/problems/rate_limited` e header `Retry-After`.

## 4.4 Estrutura de `address` {#sec-4-4}

```json
{
  "streetAddress": "Avenida Presidente Vargas",
  "number": "1000",
  "complement": "esquina com Rua Uruguaiana",
  "neighborhood": "Centro",
  "city": "Rio de Janeiro",
  "ibgeCityCode": "3304557",
  "state": "RJ",
  "postalCode": "20071-004",
  "country": "BR"
}
```

| Campo           | Tipo   | Obrigatório | Descrição                                                                                                                         |
| --------------- | ------ | ----------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `streetAddress` | string | sim         | Logradouro (avenida, rua, alameda).                                                                                               |
| `number`        | string | não         | Número do imóvel ou referência. String para tolerar `s/n`, `100A`, etc.                                                           |
| `complement`    | string | não         | Complemento ou referência adicional.                                                                                              |
| `neighborhood`  | string | sim         | Bairro.                                                                                                                           |
| `city`          | string | sim         | Município por extenso, conforme grafia oficial do IBGE.                                                                           |
| `ibgeCityCode`  | string | sim         | Código IBGE do município — string de 7 dígitos. Ver [tabela oficial](https://www.ibge.gov.br/explica/codigos-dos-municipios.php). |
| `state`         | string | sim         | Unidade federativa em sigla de 2 letras (ISO 3166-2:BR).                                                                          |
| `postalCode`    | string | não         | CEP em formato `NNNNN-NNN`.                                                                                                       |
| `country`       | string | sim         | País em ISO 3166-1 alpha-2 (default `BR`).                                                                                        |

**Validação.** O endereço é estruturado justamente para evitar dados redundantes ou
mal-formados. O `number` NÃO DEVE ser repetido dentro de `streetAddress` (o
logradouro não carrega o número); o `postalCode`, quando presente, DEVE seguir o
formato `NNNNN-NNN`. Cada campo carrega um e apenas um dado — sem duplicar
informação entre campos.

Todos os identificadores deste protocolo usam **camelCase**.
