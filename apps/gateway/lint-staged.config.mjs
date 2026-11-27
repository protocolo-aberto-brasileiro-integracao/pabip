// lint-staged do gateway. Os padrões com "/" são casados a partir da raiz do repo (onde o
// husky roda o hook). O eslint roda com cwd = apps/gateway, usando o binário e o
// eslint.config.mjs do próprio gateway; eslint --fix já aplica o Prettier.
// Mesmo escopo de `npm run lint` e `npm run lint:cli`.
import {execFileSync} from 'node:child_process';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';

const GATEWAY = dirname(fileURLToPath(import.meta.url));
const eslintFix = {
  title: 'eslint --fix (apps/gateway)',
  task: async (files) => {
    execFileSync(join(GATEWAY, 'node_modules/.bin/eslint'), ['--fix', ...files], {cwd: GATEWAY, stdio: 'inherit'});
  },
};

export default {
  'apps/gateway/{src,test}/**/*.ts': eslintFix,
  'apps/gateway/cli/src/**/*.ts': eslintFix,
};
