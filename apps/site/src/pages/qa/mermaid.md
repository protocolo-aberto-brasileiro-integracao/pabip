---
title: QA · Mermaid
unlisted: true
---

# QA · Mermaid

Página de verificação (subetapa 2.2), fora da navegação e do sitemap: confere que os diagramas usam só a paleta da marca nos temas claro e escuro. O teste `npm run test:e2e` varre as cores do SVG gerado.

```mermaid
sequenceDiagram
  participant P as Ente privado
  participant E as Ente público
  P->>E: POST /image-analytics/events
  E-->>P: 202 Accepted
  Note over P,E: Exemplo ilustrativo, não normativo
```

```mermaid
flowchart LR
  A[Leitura de placa] --> B{Lote válido?}
  B -- sim --> C[Publicar]
  B -- não --> D[Corrigir e reenviar]
```

Descrição textual: um ente privado envia leituras ao ente público, que responde 202; um lote inválido é corrigido e reenviado.
