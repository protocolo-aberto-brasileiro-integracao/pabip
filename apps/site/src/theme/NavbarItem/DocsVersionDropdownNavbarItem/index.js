// Wrap (não eject) — subetapa 2.2. Docusaurus fixado em 3.10.2.
// O seletor de versão só aparece na aba do plugin que ele controla
// (Especificação), como o MCP (doc 01 §1.2; doc 03 §4.3).
import React from 'react';
import DocsVersionDropdownNavbarItem from '@theme-original/NavbarItem/DocsVersionDropdownNavbarItem';
import {useActivePlugin} from '@docusaurus/plugin-content-docs/client';

export default function DocsVersionDropdownNavbarItemWrapper(props) {
  const active = useActivePlugin({failfast: false});
  if (!active || active.pluginId !== (props.docsPluginId ?? 'default')) return null;
  return <DocsVersionDropdownNavbarItem {...props} />;
}
