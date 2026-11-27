// Wrap (não eject) de DocSidebarItem/Category — Fase 6 (QA). Docusaurus fixado em 3.10.2.
// Grupos de topo NÃO colapsáveis e sem página própria ("Base do protocolo", "Eixo 1 ·
// Autenticação", "Comece aqui"…) são rótulos de seção, como no MCP. O original os
// renderiza como <a> sem href, o que o Lighthouse reprova (SEO: crawlable-anchors) e
// não é semântico. Aqui viram <span> com as mesmas classes, então o CSS e o
// comportamento (lista sempre aberta) não mudam. Os demais casos seguem o original.
import React from 'react';
import clsx from 'clsx';
import {ThemeClassNames} from '@docusaurus/theme-common';
import {isActiveSidebarItem} from '@docusaurus/plugin-content-docs/client';
import Category from '@theme-original/DocSidebarItem/Category';
import DocSidebarItems from '@theme/DocSidebarItems';

export default function CategoryWrapper(props) {
  const {item, onItemClick, activePath, level} = props;
  if (item.collapsible !== false || item.href) return <Category {...props} />;
  const isActive = isActiveSidebarItem(item, activePath);
  return (
    <li
      className={clsx(
        ThemeClassNames.docs.docSidebarItemCategory,
        ThemeClassNames.docs.docSidebarItemCategoryLevel(level),
        'menu__list-item',
        item.className,
      )}>
      <div className="menu__list-item-collapsible">
        <span className={clsx('menu__link', 'pabip-sidebar-group', {'menu__link--active': isActive})}>{item.label}</span>
      </div>
      <ul className="menu__list">
        <DocSidebarItems items={item.items} tabIndex={0} onItemClick={onItemClick} activePath={activePath} level={level + 1} />
      </ul>
    </li>
  );
}
