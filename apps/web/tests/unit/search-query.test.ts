import { HotelListQuerySchema } from '@vayo/contracts';
import { describe, expect, it } from 'vite-plus/test';

import { parseSearchQuery, toLocationQuery } from '#/features/search/search-query.ts';

describe('parseSearchQuery', () => {
  it('defaults to every hotel on page 1', () => {
    expect(parseSearchQuery({})).toEqual({ query: '', page: 1 });
  });

  it('trims the text and takes the first of repeated parameters', () => {
    expect(parseSearchQuery({ query: ['  quay ', 'lofts'], page: '3' })).toEqual({
      query: 'quay',
      page: 3,
    });
  });

  it.each(['0', '-1', '1.5', 'abc', '', '1e20'])('reads page=%s as page 1', (page) => {
    expect(parseSearchQuery({ page }).page).toBe(1);
  });

  it('keeps the text within what the API accepts', () => {
    const { query } = parseSearchQuery({ query: `\0${'a'.repeat(200)}` });

    expect(HotelListQuerySchema.parse({ query }).query).toBe('a'.repeat(100));
  });
});

describe('toLocationQuery', () => {
  it('leaves the defaults out of the URL', () => {
    expect(toLocationQuery({ query: '', page: 1 })).toEqual({});
  });

  it('keeps the text and a later page', () => {
    expect(toLocationQuery({ query: 'Brașov', page: 2 })).toEqual({ query: 'Brașov', page: '2' });
  });
});
