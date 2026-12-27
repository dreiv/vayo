import { expect, test } from 'vite-plus/test';

import { loadConfig } from '#/config.ts';

const DATABASE_URL = 'postgres://vayo:vayo@localhost:5432/vayo';

test('splits the allowed origins', () => {
  const config = loadConfig({
    DATABASE_URL,
    CORS_ALLOWED_ORIGINS: 'https://a.test, https://b.test',
  });
  expect(config.CORS_ALLOWED_ORIGINS).toEqual(['https://a.test', 'https://b.test']);
});

test('requires allowed origins in production', () => {
  expect(() => loadConfig({ DATABASE_URL, NODE_ENV: 'production' })).toThrow(
    'CORS_ALLOWED_ORIGINS is required',
  );
});
