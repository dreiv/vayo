import tailwindcss from '@tailwindcss/vite';
import vue from '@vitejs/plugin-vue';
import { msw } from 'msw/vite';
import { defineConfig, lazyPlugins } from 'vite-plus';
import { playwright } from 'vite-plus/test/browser-playwright';

export default defineConfig({
  // msw() only serves the mock worker script; mocking starts in `--mode mock` and in tests.
  plugins: lazyPlugins(() => [vue(), tailwindcss(), msw()]),
  server: {
    port: 5173,
    strictPort: true,
    // The E2E stack points this at its own API.
    proxy: { '/api': process.env['API_PROXY_TARGET'] ?? 'http://localhost:3000' },
  },
  optimizeDeps: {
    include: ['vite-plus/test/browser'],
  },
  test: {
    projects: [
      {
        extends: true,
        test: { name: 'unit', environment: 'node', include: ['tests/unit/**/*.test.ts'] },
      },
      {
        extends: true,
        test: {
          name: 'browser',
          include: ['tests/browser/**/*.test.ts'],
          setupFiles: ['tests/browser/setup.ts'],
          browser: {
            enabled: true,
            headless: true,
            provider: playwright(),
            instances: [{ browser: 'chromium' }],
          },
        },
      },
    ],
  },
});
