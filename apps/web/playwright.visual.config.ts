import { defineConfig } from '@playwright/test';

// Visual regression against the built Storybook. Baselines are platform-specific (system fonts
// differ), so they live under `{platform}` and only the Linux ones are committed; other platforms
// regenerate them with `vp run visual:update`.
export default defineConfig({
  testDir: 'visual',
  outputDir: 'test-results/visual',
  snapshotPathTemplate: '{testDir}/baselines/{platform}/{projectName}/{arg}{ext}',
  updateSnapshots: 'none',
  fullyParallel: true,
  forbidOnly: !!process.env['CI'],
  reporter: process.env['CI']
    ? [['github'], ['html', { open: 'never', outputFolder: 'playwright-report/visual' }]]
    : [['list'], ['html', { open: 'never', outputFolder: 'playwright-report/visual' }]],
  expect: { timeout: 10_000, toHaveScreenshot: { threshold: 0 } },
  use: {
    baseURL: 'http://localhost:6007',
    deviceScaleFactor: 1,
    colorScheme: 'light',
    contextOptions: { reducedMotion: 'reduce' },
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1280, height: 800 } } },
    { name: 'phone', use: { viewport: { width: 390, height: 844 } }, grep: /Pages\// },
  ],
  webServer: {
    command: 'vp preview --outDir storybook-static --port 6007 --strictPort --bypass-lock',
    url: 'http://localhost:6007/index.json',
    timeout: 120_000,
    reuseExistingServer: !process.env['CI'],
  },
});
