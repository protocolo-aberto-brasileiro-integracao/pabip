// "Copiar página" (Fase 4; doc 03 §3; doc 01 §1.5), como o MCP: botão principal
// que copia o .md gêmeo + menu com Copiar página / Ver como Markdown / Baixar .md.
// Sem backend: fetch(<url>.md) → navigator.clipboard. Acessível: menu-botão com
// aria-haspopup/aria-expanded, setas/Home/End/Esc, foco devolvido ao botão e
// feedback "Copiado" numa região aria-live. Estilos: .pabip-page-actions (tokens).
import React, {useCallback, useEffect, useRef, useState} from 'react';
import useBaseUrl from '@docusaurus/useBaseUrl';
import {mdUrlFor} from '@site/src/lib/md-url.mjs';
import Icon from './Icon';

const MSG = {copied: 'Copiado', error: 'Não foi possível copiar', loading: 'Copiando…'};

export default function PageActions({permalink}) {
  const mdPath = mdUrlFor(permalink);
  const href = useBaseUrl(mdPath);
  const fileName = mdPath.split('/').pop();
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState(null);
  const rootRef = useRef(null);
  const toggleRef = useRef(null);
  const itemsRef = useRef([]);

  const copy = useCallback(async () => {
    setStatus('loading');
    try {
      const res = await fetch(href, {headers: {Accept: 'text/markdown, text/plain'}});
      if (!res.ok) throw new Error(String(res.status));
      await navigator.clipboard.writeText(await res.text());
      setStatus('copied');
    } catch {
      setStatus('error');
    }
  }, [href]);

  useEffect(() => {
    if (status !== 'copied' && status !== 'error') return undefined;
    const t = setTimeout(() => setStatus(null), 2500);
    return () => clearTimeout(t);
  }, [status]);

  const close = useCallback((refocus) => {
    setOpen(false);
    if (refocus) toggleRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    itemsRef.current[0]?.focus();
    const onDoc = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) close(false);
    };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, [open, close]);

  const onMenuKey = (e) => {
    const items = itemsRef.current.filter(Boolean);
    const i = items.indexOf(document.activeElement);
    const go = (n) => { e.preventDefault(); items[(n + items.length) % items.length]?.focus(); };
    if (e.key === 'ArrowDown') go(i + 1);
    else if (e.key === 'ArrowUp') go(i - 1);
    else if (e.key === 'Home') go(0);
    else if (e.key === 'End') go(items.length - 1);
    else if (e.key === 'Escape') { e.preventDefault(); close(true); }
    else if (e.key === 'Tab') close(false);
  };

  const label = status === 'copied' ? MSG.copied : 'Copiar página';
  return (
    <div className="pabip-page-actions" ref={rootRef}>
      <div className="pabip-page-actions__group">
        <button type="button" className="pabip-page-actions__copy" onClick={copy} aria-describedby="pabip-page-actions-status">
          <Icon name={status === 'copied' ? 'check' : 'copy'} size={16} />
          <span>{label}</span>
        </button>
        <button
          type="button"
          ref={toggleRef}
          className="pabip-page-actions__toggle"
          aria-label="Mais opções da página"
          aria-haspopup="menu"
          aria-expanded={open}
          aria-controls="pabip-page-actions-menu"
          onClick={() => setOpen((o) => !o)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown' && !open) { e.preventDefault(); setOpen(true); }
          }}>
          <Icon name="chevron" size={16} />
        </button>
      </div>
      <ul id="pabip-page-actions-menu" className="pabip-page-actions__menu" role="menu" aria-label="Ações da página" hidden={!open} onKeyDown={onMenuKey}>
        <li role="none">
          <button type="button" role="menuitem" ref={(el) => (itemsRef.current[0] = el)} onClick={() => { close(true); copy(); }}>
            <span className="pabip-page-actions__title">Copiar página</span>
            <span className="pabip-page-actions__hint">Copia a página em Markdown, para usar com LLMs</span>
          </button>
        </li>
        <li role="none">
          <a role="menuitem" ref={(el) => (itemsRef.current[1] = el)} href={href} target="_blank" rel="noopener" onClick={() => close(false)}>
            <span className="pabip-page-actions__title">Ver como Markdown</span>
            <span className="pabip-page-actions__hint">Abre esta página como texto Markdown</span>
          </a>
        </li>
        <li role="none">
          <a role="menuitem" ref={(el) => (itemsRef.current[2] = el)} href={href} download={fileName} onClick={() => close(false)}>
            <span className="pabip-page-actions__title">Baixar .md</span>
            <span className="pabip-page-actions__hint">Salva o arquivo {fileName}</span>
          </a>
        </li>
      </ul>
      <span id="pabip-page-actions-status" className="pabip-sr-only" role="status" aria-live="polite">
        {status ? MSG[status] : ''}
      </span>
    </div>
  );
}
