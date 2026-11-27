## Motivação e contexto das mudanças
<!-- Explique a motivação técnica e de produto para que quem não acompanhou entenda por que a mudança é necessária e seus impactos. -->

## Partes afetadas
- [ ] `spec/` (norma: PROTOCOLO.md, OpenAPI)
- [ ] `apps/site`
- [ ] `apps/gateway`

## Issues e documentos relacionados
<!-- Links para issues, discussões ou documentos. -->

## Validações
<!-- Screenshots, saída de testes ou passos para reproduzir, quando fizer sentido. -->

## Checklist
- [ ] Os campos acima foram preenchidos
- [ ] **Título em português**, simples e não muito técnico
- [ ] **Testes** adicionados ou atualizados; se não, explique o motivo
- [ ] Se mudou a **norma** (`spec/PROTOCOLO.md`): `npm run check:site` passa e o gateway continua conforme
- [ ] Se mudou o **contrato OpenAPI**: yaml e html em `spec/openapi/` atualizados juntos
- [ ] Se mudou o **esquema do banco do gateway**: migration Prisma incluída
- [ ] Se mudou **variáveis de ambiente do gateway**: `.env.example` e README atualizados
