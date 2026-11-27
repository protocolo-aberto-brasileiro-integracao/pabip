// rehype (subetapa 2.2; doc 03 §5.1): tabelas largas rolam na horizontal
// (Infima: display:block; overflow:auto). Para quem usa teclado conseguir
// rolar, cada <table> recebe tabindex="0" (axe: scrollable-region-focusable).
export default function rehypeFocusableTables() {
  const walk = (node) => {
    if (node.type === 'element' && node.tagName === 'table') {
      node.properties = {...node.properties, tabIndex: 0};
    }
    if (node.children) node.children.forEach(walk);
  };
  return (tree) => walk(tree);
}
