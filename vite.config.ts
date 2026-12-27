import { defineConfig } from 'vite-plus';

export default defineConfig({
  staged: { '*': 'vp check --fix' },
  fmt: { singleQuote: true, ignorePatterns: ['packages/db/migrations/**'] },
  lint: {
    plugins: ['typescript', 'unicorn', 'oxc', 'import', 'vue', 'vitest'],
    categories: { correctness: 'error', suspicious: 'error', perf: 'error' },
    options: { typeAware: true, typeCheck: true, denyWarnings: true },
    jsPlugins: [{ name: 'vite-plus', specifier: 'vite-plus/oxlint-plugin' }],
    rules: {
      'no-console': ['error', { allow: ['error'] }],
      'vite-plus/prefer-vite-plus-imports': 'error',
      // Stylesheets are imported for their side effect.
      'import/no-unassigned-import': ['error', { allow: ['**/*.css'] }],
      // Express 5 forwards rejected handler promises to the error middleware.
      'oxc/no-async-endpoint-handlers': 'off',
    },
    overrides: [{ files: ['**/*.vue'], env: { vue: true } }],
  },
  run: {
    cache: true,
    tasks: {
      'services:up': { command: 'docker compose up -d --wait', cache: false },
      'services:down': { command: 'docker compose down', cache: false },
      'services:logs': { command: 'docker compose logs -f', cache: false },
      'db:generate': { command: 'vp exec drizzle-kit generate', cwd: 'packages/db', cache: false },
      'db:migrate': {
        command: 'node --env-file-if-exists=apps/api/.env packages/db/src/migrate.ts',
        cache: false,
      },
      'db:seed': {
        command: 'node --env-file-if-exists=apps/api/.env packages/db/src/seed.ts',
        cache: false,
      },
      // Needs PostgreSQL (`vp run services:up`); it builds, fills and serves its own stack.
      e2e: { command: 'vp exec playwright test', cwd: 'apps/web', cache: false },
      lighthouse: { command: 'vp exec lhci autorun', cwd: 'apps/web', cache: false },
      // Builds Storybook, then screenshots every story and runs axe on each. Not in `ready` or CI.
      visual: {
        command:
          'pnpm --filter @vayo/web build-storybook && vp exec playwright test --config=playwright.visual.config.ts',
        cwd: 'apps/web',
        cache: false,
      },
      'visual:update': {
        command:
          'pnpm --filter @vayo/web build-storybook && vp exec playwright test --config=playwright.visual.config.ts --update-snapshots',
        cwd: 'apps/web',
        cache: false,
      },
    },
  },
});
