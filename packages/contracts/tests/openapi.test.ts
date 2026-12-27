import { expect, test } from 'vite-plus/test';

import { HotelListQuerySchema } from '../src/index.ts';
import { openApiDocument } from '../src/openapi.ts';

test('documents every hotel route', () => {
  expect(Object.keys(openApiDocument.paths ?? {})).toEqual([
    '/api/v1/hotels',
    '/api/v1/hotels/{hotelId}',
  ]);
});

test('applies list query defaults', () => {
  expect(HotelListQuerySchema.parse({})).toEqual({ query: '', page: 1, pageSize: 20 });
});
