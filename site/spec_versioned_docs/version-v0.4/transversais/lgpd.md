---
title: "Camadas transversais — LGPD by design"
sidebar_label: "LGPD by design"
pagination_label: "LGPD by design"
description: "Minimização, separação e retenção de dados pessoais em todos os eixos."
normative: true
---

<!-- Gerado por site/scripts/split-protocolo.mjs a partir de PROTOCOLO.md. Não editar. -->

# Camadas transversais — LGPD by design

## 8. Camadas Transversais {#sec-8}

## 8.1 LGPD by design {#sec-8-1}

Três princípios atravessam todos os eixos.

1. **Minimização** — cada payload transporta apenas o mínimo necessário. A
   imagem viaja como URL pré-assinada, nunca como bytes embarcados: o envelope
   carrega só o crop essencial à detecção (`evidenceUrl`), enquanto o frame de
   contexto e o `address` completo ficam no endpoint de detalhe ([§6.3](../eixo-4/envelope-e-evento.md#sec-6-3)/[§6.5](../eixo-4/detalhe-do-evento.md#sec-6-5));
   metadados de veículo descem para o detalhe; feedback é anonimizado; detecção
   viaja sem identificação.
2. **Separação detecção/identificação** — ente privado detecta; ente público identifica
   e age. Ente Privado nunca cruza com bases públicas de restrição. Esta separação é
   condição de conformidade com a LGPD: o privado não tem acesso ao que é do
   estado.
3. **Retenção máxima declarada** — o ente privado publica retenção máxima por
   categoria (imagens, eventos, feedback) em sua documentação pública. Ente Público
   sabe quando o dado some. Evidências de face têm regra de deleção mais estrita
   (10 min) — ver [§6.4](../eixo-4/dados-por-batchtype.md#sec-6-4). As API keys ([§3.3](../eixo-1/publicacao.md#sec-3-3)) DEVERIAM ser rotacionadas
   semestralmente, com janela de sobreposição, para limitar a exposição em caso de
   vazamento.
