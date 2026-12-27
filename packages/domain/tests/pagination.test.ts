import { expect, test } from 'vite-plus/test';

import { pageMeta, pageOffset } from '../src/index.ts';

test('computes the row offset of a page', () => {
  expect(pageOffset({ page: 3, pageSize: 20 })).toBe(40);
});

test('counts pages, including none for an empty result', () => {
  expect(pageMeta({ page: 1, pageSize: 20 }, 41).totalPages).toBe(3);
  expect(pageMeta({ page: 1, pageSize: 20 }, 0).totalPages).toBe(0);
});
