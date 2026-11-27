---
title: "Glossário"
sidebar_label: "Glossário"
pagination_label: "Glossário"
description: "Termos usados na especificação do PABIP, de Ente Público e Ente Privado a sensor node, perfil e escopo."
normative: true
hide_title: true
merge_title: true
---

<!-- Gerado por site/scripts/split-protocolo.mjs a partir de PROTOCOLO.md. Não editar. -->

## 1.2 Glossário {#sec-1-2}

O glossário está agrupado por tema. Termos em `code` são identificadores que aparecem
nos contratos.

**Partes e estrutura**

| Termo        | Definição                                                                                                                                                                                                                                 |
| ------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Ente Privado | Organização privada que opera a captação urbana (câmeras e sensores), produz e disponibiliza os dados (vídeo, eventos) e recebe a contrapartida. Expõe os endpoints de consumo.                                                           |
| Ente Público | Autoridade pública (prefeitura, polícia, guarda) que consome os dados, atua operacionalmente e devolve a contrapartida. Expõe o endpoint de recebimento de eventos.                                                                       |
| Eixo         | Cada domínio normativo do protocolo: autenticação, sensor nodes, vídeo, analíticos de imagem e contra partida.                                                                                                                            |
| Perfil       | Capacidade de conformidade declarada por uma implementação (`video-live`, `image-analytics-plates`, …). Avaliado por perfil, não em bloco ([§2](./perfis-de-conformidade.md#sec-2)).                                                                                           |
| Capability   | Recurso declarado por um sensor node individual (`live`, `recorded`, `lpr`, `facial`). Distinto de Perfil: Perfil é da implementação; capability é do nó.                                                                                 |

**Sensoriamento, eventos e dados**

| Termo         | Definição                                                                                                                                                                                                                                                            |
| ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Sensor node   | Unidade de captura/sensoriamento identificada por UUID estável. Na v1, apenas o tipo `camera`.                                                                                                                                                                       |
| Evento        | Fato discreto detectado por um sensor node (ex.: leitura de placa, detecção de face).                                                                                                                                                                                |
| `batchType`   | Tipo único dos eventos de um batch. Valores na v1: `plate`, `face`.                                                                                                                                                                                                  |
| Detecção      | Ato do Ente Privado de localizar um padrão na imagem (placa, rosto) sem atribuir identidade.                                                                                                                                                                         |
| Identificação | Cruzamento com bases e atribuição de identidade a uma detecção. Prerrogativa exclusiva do Ente Público ([§6.6](../eixo-4/separacao-deteccao-identificacao.md#sec-6-6)).                                                                                                                                                       |
| Evidência     | Imagem que evidencia uma detecção. Pode ser representada de diversas formas — por exemplo, um recorte fechado em alta resolução (`evidenceUrl`) e um frame de contexto mais aberto da cena (`contextEvidence.url`).                                                   |
| Bounding box  | Retângulo que localiza a detecção dentro do frame de contexto. Representado pelos quatro cantos em pixels absolutos de `contextEvidence` — `detectionBoxX1`/`detectionBoxY1` (superior-esquerdo) e `detectionBoxX2`/`detectionBoxY2` (inferior-direito). Ver [§6.5](../eixo-4/detalhe-do-evento.md#sec-6-5). |

**Vídeo**

| Termo                  | Definição                                                                                                                               |
| ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| HLS                    | HTTP Live Streaming — protocolo de entrega de vídeo em segmentos (`.m3u8`).                                                             |
| Live / VOD             | Modalidades de reprodução: ao vivo (live) vs. histórico gravado (VOD, _Video on Demand_).                                               |
| Sessão de playback     | Contexto criado por `POST /video/playback/{id}/session`; a `streamUrl` tem TTL curto para início e a sessão dura até 4h após conectada. |
| LPR                    | _License Plate Recognition_ — leitura automatizada de placas; capability `lpr`.                                                         |
| Catálogo de descoberta | Janela de vídeo disponível (`firstClipDate`/`lastClipDate`) e seus gaps.                                                                |
| Discontinuity          | Intervalo sem gravação dentro da janela disponível.                                                                                     |

**Autenticação e segurança**

| Termo                             | Definição                                                                                                                |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| API key                           | Credencial opaca de longa duração, apresentada no header `X-API-Key` sobre TLS. Emitida pela parte que expõe o endpoint. |
| Escopo (scope)                    | Permissão no padrão `eixo:recurso:ação` vinculada à API key no servidor ([§3.4](../eixo-1/escopos.md#sec-3-4)).                                          |
| IP allowlist                      | Restrição de uma API key a um conjunto de IPs/ranges de origem acordados.                                                |
| Pre-signed URL (URL pré-assinada) | URL com credenciais embutidas, TTL curto (≤ 5 min) e single-use. Usada para `streamUrl` e `evidenceUrl`.                 |
| Problem Details                   | Formato canônico de erro (RFC 7807) usado por todos os endpoints ([§1.4](./erros.md#sec-1-4)).                                                 |
| Rate limit                        | Limite de requisições por janela; excedentes recebem `429` com header `Retry-After`.                                     |

**Contrapartida e qualidade**

| Termo                     | Definição                                                                                     |
| ------------------------- | --------------------------------------------------------------------------------------------- |
| Contra partida (feedback) | Retorno agregado e periódico do Ente Público sobre o impacto dos dados recebidos (Eixo 5).    |
| Resultado Gerado          | Resultado operacional reportado na contrapartida: `recuperacao`, `apreensao`, `investigacao`. |
| SLO                       | _Service Level Objective_ — metas de latência/disponibilidade por endpoint ([§8.2](../transversais/slo.md#sec-8-2)).            |
| SLA                       | _Service Level Agreement_ — compromissos de qualidade de mídia do vídeo ([§5.4](../eixo-3/qualidade-e-sla.md#sec-5-4)).               |
