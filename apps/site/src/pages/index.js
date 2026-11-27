import {Redirect} from '@docusaurus/router';

// A aba padrão é Documentação (doc 02 §2.1).
export default function Home() {
  return <Redirect to="/docs/introducao" />;
}
