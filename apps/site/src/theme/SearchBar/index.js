// Wrap da busca local (Fase 5). Ajustes de acessibilidade sobre o DOM do plugin
// (@easyops-cn/docusaurus-search-local, autocomplete.js), sem rede:
// - aria-label do input em pt-BR (o plugin fixa "Search") e aria-keyshortcuts;
// - combobox com aria-controls apontando para o listbox (axe: aria-required-attr);
// - o link "Ver todos os resultados" dentro do listbox vira role="option"
//   (axe: aria-required-children).
// - Fase 6 (QA de teclado): o plugin devolve o foco ao campo quando o índice termina
//   de carregar se o campo JÁ FOI focado alguma vez — inclusive quando a pessoa só
//   passou por ele com Tab e seguiu adiante. Isso "roubava" o foco no meio da página.
//   Aqui, um focus() programático depois que o campo perdeu o foco é ignorado, salvo
//   logo após o atalho ⌘K/Ctrl+K.
import React, {useEffect, useRef} from 'react';
import SearchBar from '@theme-original/SearchBar';

let lastShortcut = -Infinity;
if (typeof document !== 'undefined') {
  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') lastShortcut = performance.now();
  }, true);
}

function guardFocus(input) {
  if (input.dataset.pabipFocusGuard) return;
  input.dataset.pabipFocusGuard = '1';
  let blurred = false;
  input.addEventListener('focus', () => { blurred = false; });
  // Só conta como "saiu do campo" quando o foco foi para OUTRO elemento (Tab/clique).
  // O autocomplete.js move o input no DOM ao iniciar, o que também dispara blur
  // (o foco vai para o body); esse caso não pode bloquear a volta do foco.
  input.addEventListener('blur', () => {
    setTimeout(() => {
      const a = document.activeElement;
      blurred = !!a && a !== document.body && a !== input;
    }, 0);
  });
  const original = input.focus.bind(input);
  input.focus = (...args) => {
    const a = document.activeElement;
    const elsewhere = blurred && a && a !== document.body && a !== input;
    if (elsewhere && performance.now() - lastShortcut > 1000) return undefined;
    return original(...args);
  };
}

function patch(root) {
  const input = root.querySelector('input.navbar__search-input');
  if (!input) return;
  guardFocus(input);
  if (input.getAttribute('aria-label') !== 'Buscar na documentação') input.setAttribute('aria-label', 'Buscar na documentação');
  if (!input.hasAttribute('aria-keyshortcuts')) input.setAttribute('aria-keyshortcuts', 'Meta+K Control+K');
  const list = root.querySelector('[role="listbox"]');
  if (list) {
    if (list.id && input.getAttribute('aria-controls') !== list.id) input.setAttribute('aria-controls', list.id);
    for (const a of list.querySelectorAll('a:not([role])')) a.setAttribute('role', 'option');
  }
}

export default function SearchBarWrapper(props) {
  const ref = useRef(null);
  useEffect(() => {
    const root = ref.current?.parentElement;
    if (!root) return undefined;
    patch(root);
    const obs = new MutationObserver(() => patch(root));
    obs.observe(root, {subtree: true, childList: true, attributes: true, attributeFilter: ['aria-label', 'role', 'id']});
    return () => obs.disconnect();
  }, []);
  return (
    <>
      <span ref={ref} hidden />
      <SearchBar {...props} />
    </>
  );
}
