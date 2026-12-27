import { defineConfig, devices } from '@playwright/test';

import { WEB_PORT } from './e2e/support/config.ts';

export default defineConfig({
  testDir: 'e2e',
  forbidOnly: !!process.env['CI'],
  retries: process.env['CI'] ? 1 : 0,
  reporter: process.env['CI'] ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: { baseURL: `http://localhost:${WEB_PORT}`, trace: 'retain-on-failure' },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: 'node e2e/support/stack.ts',
    // Through the proxy, so it answers only when web app, API and database are all up.
    url: `http://localhost:${WEB_PORT}/api/v1/hotels?pageSize=1`,
    timeout: 120_000,
  },
});
