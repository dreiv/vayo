import type { StorybookConfig } from '@storybook/vue3-vite';
import { msw } from 'msw/vite';
import { mergeConfig } from 'vite-plus';

// Vue, Tailwind and the `#/` imports come from ../vite.config.ts, which Storybook loads.
const config: StorybookConfig = {
  stories: ['../src/**/*.stories.ts'],
  addons: ['@storybook/addon-a11y'],
  framework: '@storybook/vue3-vite',
  core: { disableTelemetry: true },
  // The app's msw() plugin only emits the worker script for bundles that import `virtual:msw`.
  // The stories use `msw/browser`, so ask for the script in the static build as well.
  viteFinal: (vite) => mergeConfig(vite, { plugins: [msw({ mode: 'worker-only' })] }),
};

export default config;
