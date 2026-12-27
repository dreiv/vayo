import type { LocationQuery, LocationQueryRaw } from 'vue-router';

export interface SearchState {
  query: string;
  page: number;
}

/**
 * Towns offered as quick filters. The API has no location parameter or location list:
 * choosing one searches for its name, which `query` matches against name and location.

 */
export const LOCATIONS = ['Brașov', 'Cluj-Napoca', 'Constanța'] as const;

const first = (value: LocationQuery[string] | undefined) =>
  (Array.isArray(value) ? value[0] : value) ?? '';

/** Reads search state from the URL. Hand-edited values fall back instead of failing. */
export function parseSearchQuery(raw: LocationQuery): SearchState {
  // Same limits as HotelListQuerySchema, so a URL never turns into a 400.
  const query = first(raw['query']).replaceAll('\0', '').trim().slice(0, 100).trimEnd();
  const page = Number(first(raw['page']));
  return { query, page: Number.isSafeInteger(page) && page >= 1 ? page : 1 };
}

/** The inverse of `parseSearchQuery`. Defaults stay out of the URL. */
export function toLocationQuery({ query, page }: SearchState): LocationQueryRaw {
  return {
    ...(query ? { query } : {}),
    ...(page > 1 ? { page: String(page) } : {}),
  };
}
