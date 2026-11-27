# legado/ — artefatos aposentados (Fase 6)

Estes arquivos estavam na raiz do repositório e foram **movidos** para cá na Fase 6
(doc 03 §7). Nada foi apagado. Foram aposentados porque são derivados do texto, usam a marca
antiga e/ou estão defasados em relação ao `PROTOCOLO.md`, que é a fonte da verdade.
Manter cópias paralelas geraria divergência. O dono pode removê-los quando aprovar.

| Arquivo | Por que foi aposentado | Substituto no site |
|---|---|---|
| `protocolo.html` | HTML derivado do PROTOCOLO.md (19 jun), com fontes e cores antigas | Rota de impressão `/especificacao/rascunho/imprimir`: todas as páginas da spec em uma, com `@media print`. Para ler: `/especificacao/` (versão Atual) |
| `PABIP — … Segurança Pública.pdf` | PDF de 19 jun com a marca antiga, provavelmente defasado | PDF gerado localmente da rota de impressão: `cd site && npm run build && npm run pdf` → `site/build/pdf/pabip-especificacao-rascunho.pdf` |
| `PABIP — … Segurança Pública.docx` | Mesmo conteúdo do PDF, em Word | Não há substituto. **D-17**: o plano recomenda aposentar o DOCX, e ele não é gerado. Se o dono precisar de DOCX, dá para gerar a partir da rota de impressão |
| `Guia — Recebendo Leituras de Placa (Ente Público).pdf` | O PDF não é pesquisável nem linkável por seção, e o cabeçalho usa o nome divergente "Protocolo Aberto de Integrações" (D-01) | Guia migrado para 6 páginas em `/docs/implementar/leituras-de-placa/` (Visão geral, Passos 1-4, Checklist; Fase 3.2) |

## Fora do escopo do site: ficaram na raiz, sem mudança

- `cicc.webp`, `muralha-paulista.webp`, `smart-sampa.webp`: origem e licença desconhecidas. Só podem ser usados depois que o dono confirmar autoria e permissão (D-11).
- `font-saans/` e `Gabriel_Rebranding_Logomarca_Mono_Branca.png`: marca da Gabriel. Não são usados no site, e o destino fica a critério do dono.

## Como reverter

```sh
mv legado/protocolo.html legado/PABIP\ —\ *.pdf legado/PABIP\ —\ *.docx legado/Guia\ —\ *.pdf .
```

O `git status` mostra os quatro arquivos como movidos: estavam no índice (`A`) e ainda não há commits.
