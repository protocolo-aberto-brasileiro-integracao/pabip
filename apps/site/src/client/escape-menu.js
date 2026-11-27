// Fecha o menu móvel com Escape e devolve o foco ao botão (revisão 2.2; WCAG 2.1.2/2.4.3).
// O Docusaurus 3.10 não trata Escape no painel nativo.
if (typeof document !== 'undefined') {
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !document.querySelector('.navbar-sidebar--show')) return;
    const close = document.querySelector('.navbar-sidebar__close');
    if (!close) return;
    close.click();
    document.querySelector('.navbar__toggle')?.focus();
  });
}
