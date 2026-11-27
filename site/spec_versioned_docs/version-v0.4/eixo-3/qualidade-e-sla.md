---
title: "Qualidade mínima e SLA de vídeo"
sidebar_label: "Qualidade e SLA"
pagination_label: "Qualidade e SLA"
description: "Requisitos mínimos de qualidade de mídia e disponibilidade do vídeo."
normative: true
---

<!-- Gerado por site/scripts/split-protocolo.mjs a partir de PROTOCOLO.md. Não editar. -->

# Qualidade mínima e SLA de vídeo

## 5.4 Qualidade mínima e SLA {#sec-5-4}

| Item                        | Mínimo                           |
| --------------------------- | -------------------------------- |
| Resolução                   | 720p                             |
| Frame rate                  | 10 fps                           |
| Codec                       | H.264                            |
| Bitrate                     | ≥ 768 kbps                       |
| Latência (live)             | < 10 s                           |
| Disponibilidade             | ≥ 95 % mensal (live e histórico) |
| Retenção mínima (histórico) | 7 dias                           |

Nó abaixo dos mínimos é **não-conforme**, independentemente de estar
operacional. O hosting das mídias é responsabilidade do ente privado.

**Definição de disponibilidade.** Aqui, disponibilidade é medida do ponto de vista
de quem consome: o **percentual de tentativas de acesso a vídeo bem-sucedidas sobre
os vídeos que deveriam estar disponíveis** — em outras palavras, das vezes em que um
operador tenta assistir (live ou um trecho dentro da janela de retenção, fora de
`discontinuities`), quantas efetivamente reproduzem. **Não** se trata de uptime de
componente em painel de observabilidade, mas da experiência real de reprodução.
