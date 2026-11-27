// Placeholder de decisão do dono (doc 02 §7; doc 03 §6 Fase 5, antecipado na 3.1).
// Visível SÓ em build de rascunho (PABIP_DRAFT=1 → customFields.pabipDraft).
// Em build de release o check-placeholders falha se houver <Dono> no conteúdo,
// então nada aqui chega publicado por engano.
import React from 'react';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';

export default function Dono({id, children}) {
  const {siteConfig} = useDocusaurusContext();
  if (!siteConfig.customFields?.pabipDraft) return null;
  return (
    <span className="pabip-dono" data-dono={id}>
      [DONO{id ? ` ${id}` : ''}] {children}
    </span>
  );
}
