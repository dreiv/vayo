import { defineConfig } from 'vite-plus';

export default defineConfig({
  staged: { '*': 'vp check --fix' },
  fmt: { singleQuote: true },
  lint: {
    options: { typeAware: true, typeCheck: true },
    jsPlugins: [{ name: 'vite-plus', specifier: 'vite-plus/oxlint-plugin' }],
    rules: {
      'no-console': ['error', { allow: ['error'] }],
      'vite-plus/prefer-vite-plus-imports': 'error',
    },
    overrides: [{ files: ['**/*.vue'], env: { vue: true } }],
  },
  run: { cache: true },
});
