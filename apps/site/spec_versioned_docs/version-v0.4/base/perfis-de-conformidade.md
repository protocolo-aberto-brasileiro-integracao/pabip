---
title: "Perfis de conformidade"
sidebar_label: "Perfis de conformidade"
pagination_label: "Perfis de conformidade"
description: "Perfis declarados por implementação e suas dependências."
normative: true
---

<!-- Gerado por site/scripts/split-protocolo.mjs a partir de PROTOCOLO.md. Não editar. -->

# Perfis de conformidade

## 2. Perfis de Conformidade {#sec-2}

O PABIP é declarado por **perfis granulares**. Um ente privado declara cada perfil que
implementa em sua documentação pública; entes públicos consomem apenas o que está
declarado. A conformidade é avaliada **por perfil**, não em bloco.

| Perfil                   | Cobre                                               | Depende de     |
| ------------------------ | --------------------------------------------------- | -------------- |
| `sensor-nodes`           | Manifesto de nós tipo `camera` (listagem + detalhe) | —              |
| `video-live`             | Streaming ao vivo via HLS                           | `sensor-nodes` |
| `video-recorded`         | Histórico via HLS VOD + catálogo de descoberta      | `sensor-nodes` |
| `image-analytics-plates` | Envio de batches de placa + detalhe de evento       | —              |
| `image-analytics-faces`  | Envio de batches de face + detalhe de evento        | —              |
| `feedback`               | Contra partida agregada de resultados gerados       | —              |

As dependências são **normativas**: um ente público que consome `video-live` DEVE
poder consumir também `sensor-nodes`. Um ente privado que declara `video-live`
DEVE declarar `sensor-nodes`.
