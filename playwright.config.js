import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: 'tests/e2e',
  webServer: { command: 'python -m http.server 4173', port: 4173, reuseExistingServer: !process.env.CI },
  use: { baseURL: 'http://127.0.0.1:4173', headless: true },
  reporter: [['list'], ['html', { open: 'never' }]],
});
