---
title: "Escopos de autorização"
sidebar_label: "Escopos"
pagination_label: "Escopos"
description: "Escopos eixo:recurso:ação vinculados à API key no servidor."
normative: true
---

<!-- Gerado por site/scripts/split-protocolo.mjs a partir de PROTOCOLO.md. Não editar. -->

# Escopos de autorização

## 3.4 Escopos {#sec-3-4}

Escopos vinculam-se a cada API key no servidor (mapa `key → escopos`) e seguem o
padrão `eixo:recurso:ação`. Como o modelo é único nos dois sentidos ([§3.1](./modelo-unico.md#sec-3-1)), há
escopos de leitura (consumo, fluxo Ente Público → Ente Privado) e de escrita (publicação,
fluxo Ente Privado → Ente Público):

| Escopo                        | Uso                                                   |
| ----------------------------- | ----------------------------------------------------- |
| `video:live:read`             | Consumo de stream ao vivo                             |
| `video:recorded:read`         | Consumo de histórico (catálogo + VOD)                 |
| `image-analytics:plate:read`  | Consumo de detalhe de evento de placa                 |
| `image-analytics:face:read`   | Consumo de detalhe de evento de face                  |
| `image-analytics:plate:write` | Ente Privado publica batches de placa no ente público |
| `image-analytics:face:write`  | Ente Privado publica batches de face no ente público  |
| `sensor-node:camera:read`     | Listagem e detalhe de nós tipo câmera                 |
| `feedback:write`              | Ente Público publica contra partida no ente privado   |

A API key é opaca e não carrega os escopos no próprio valor; o servidor resolve os
escopos concedidos a partir da key apresentada. Toda chamada DEVE ser autorizada
contra o(s) escopo(s) exigido(s) pelo endpoint alvo — incluindo a publicação de
detecções ([§6.1](../eixo-4/transporte.md#sec-6-1)), cujo escopo de escrita DEVE ser coerente com o `batchType` do
envelope.
