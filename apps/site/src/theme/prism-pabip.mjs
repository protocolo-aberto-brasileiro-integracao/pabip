// Temas de sintaxe (Prism) só com cores da marca (subetapa 2.1). Os temas padrão
// do Docusaurus (palenight/github/dracula) usam azuis e roxos (MARCA.md §4: sem azul).
// Valores lidos de marca/tokens.json; combinações respeitam MARCA.md §4.2
// (claro: sobre névoa; escuro: sobre grafite, sem cinza/verde-nó como texto).
import {readFileSync} from 'node:fs';

const {color: c} = JSON.parse(readFileSync(new URL('../../../../marca/tokens.json', import.meta.url), 'utf8'));

const theme = (plain, comment, string, accent) => ({
  plain,
  styles: [
    {types: ['comment', 'prolog', 'doctype', 'cdata'], style: {color: comment, fontStyle: 'italic'}},
    {types: ['punctuation', 'operator'], style: {color: plain.color}},
    {types: ['string', 'char', 'attr-value', 'inserted', 'url'], style: {color: string}},
    {types: ['property', 'attr-name', 'tag', 'selector', 'key'], style: {color: plain.color}},
    {types: ['keyword', 'boolean', 'number', 'constant', 'builtin', 'function', 'class-name'], style: {color: accent}},
    {types: ['deleted'], style: {color: plain.color, textDecorationLine: 'line-through'}},
  ],
});

// Claro: grafite/cinza-estrutura/verde-nó sobre névoa (16,5 / 5,3 / 5,7 : 1).
export const prismLight = theme({color: c.grafite, backgroundColor: c.nevoa}, c['cinza-estrutura'], c['verde-no'], c['verde-no']);
// Escuro: branco/verde-ativo sobre grafite (P-1: superfície = grafite).
export const prismDark = theme({color: c.branco, backgroundColor: c.grafite}, c.branco, c['verde-ativo'], c['verde-ativo']);
