---
title: "SLO mínimo (regra global)"
sidebar_label: "SLO mínimo"
pagination_label: "SLO mínimo"
description: "Metas mínimas de latência e disponibilidade dos endpoints HTTP."
normative: true
hide_title: true
merge_title: true
---

<!-- Gerado por site/scripts/split-protocolo.mjs a partir de PROTOCOLO.md. Não editar. -->

## 8.2 SLO mínimo (regra global) {#sec-8-2}

Todo endpoint normativo do PABIP DEVE atender, no mínimo:

- **Latência:** p95 < 2s, p99 < 5s.
- **Disponibilidade:** ≥ 99.5% mensal.

A medição é por endpoint, observada no servidor que responde a requisição,
excluindo tempo de rede do cliente. A janela de avaliação é o mês calendário.

:::note

**Nota.** [§5.4](../eixo-3/qualidade-e-sla.md#sec-5-4) declara disponibilidade ≥ 99% mensal para o **stream de vídeo**
(qualidade de mídia: live + histórico servidos). Isso é distinto do SLO dos
**endpoints HTTP** que abrem a sessão (`POST /video/playback/{id}/session`) e
servem o catálogo (`GET /video/playback/{id}/recordings`), os quais seguem a
regra global de
99.5%. [§5.4](../eixo-3/qualidade-e-sla.md#sec-5-4) fica inalterada.

:::
