import { HotelListResponseSchema, HotelSchema } from '@vayo/contracts';

import { getJson } from './client.ts';

export const PAGE_SIZE = 12;

export function fetchHotels({ query, page }: { query: string; page: number }, signal: AbortSignal) {
  const params = new URLSearchParams({ page: String(page), pageSize: String(PAGE_SIZE) });
  if (query) params.set('query', query);
  return getJson(`/api/v1/hotels?${params.toString()}`, HotelListResponseSchema, signal);
}

export function fetchHotel(hotelId: string, signal: AbortSignal) {
  return getJson(`/api/v1/hotels/${encodeURIComponent(hotelId)}`, HotelSchema, signal);
}
