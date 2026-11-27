// Wrap de MDXComponents (subetapa 2.3): componentes de conteúdo disponíveis em
// todo .mdx editorial sem import (doc 03 §4.3).
import MDXComponents from '@theme-original/MDXComponents';
import TabItem from '@theme/TabItem';
import Tabs from '@theme/Tabs';
import Dono from '@site/src/components/Dono';
import {Accordion, AccordionGroup, ApiEmbed, Badge, Button, Card, Cards, CodeGroup, Icon, LogoGallery, Selo, Selos, Step, Steps} from '@site/src/components';
import {EscalaTipografica, Paleta} from '@site/src/components/Tokens';

export default {
  ...MDXComponents,
  Accordion,
  AccordionGroup,
  ApiEmbed,
  Badge,
  Button,
  Card,
  Cards,
  CodeGroup,
  Dono,
  EscalaTipografica,
  Icon,
  LogoGallery,
  Paleta,
  Selo,
  Selos,
  Step,
  Steps,
  Tabs,
  TabItem,
};
