// Playwright (subetapa 2.2): layout, rede local, axe e screenshots.
// Usa o build estático servido em localhost; rode `npm run build` antes
// (o script test:e2e já faz isso).
import {defineConfig, devices} from '@playwright/test';

const PORT = 3210;

export default defineConfig({
  testDir: './e2e',
  timeout: 60_000,
  fullyParallel: true,
  reporter: [['list']],
  use: {
    ...devices['Desktop Chrome'],
    baseURL: `http://localhost:${PORT}`,
    // Chromium local baixado por `npx playwright install chromium`.
    channel: undefined,
  },
  webServer: {
    command: `npx docusaurus serve --port ${PORT} --host localhost --no-open`,
    url: `http://localhost:${PORT}/docs/introducao`,
    reuseExistingServer: false,
    timeout: 60_000,
  },
});
