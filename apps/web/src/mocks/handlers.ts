import { HotelListQuerySchema, HotelParamsSchema, type ProblemDetails } from '@vayo/contracts';
import { http, HttpResponse } from 'msw';

import { hotels } from './data.ts';

// Shared by `dev:mock`, the browser tests and, later, Storybook.

export function problem(status: number, title: string) {
  return HttpResponse.json<ProblemDetails>(
    { type: 'about:blank', title, status },
    { status, headers: { 'content-type': 'application/problem+json' } },
  );
}

const contains = (text: string, term: string) =>
  text.toLocaleLowerCase('ro').includes(term.toLocaleLowerCase('ro'));

export const handlers = [
  http.get('*/api/v1/hotels', ({ request }) => {
    const parsed = HotelListQuerySchema.safeParse(
      Object.fromEntries(new URL(request.url).searchParams),
    );
    if (!parsed.success) return problem(400, 'Bad Request');

    const { query, page, pageSize } = parsed.data;
    const matches = hotels.filter(
      ({ name, location }) => contains(name, query) || contains(location, query),
    );
    return HttpResponse.json({
      data: matches.slice((page - 1) * pageSize, page * pageSize),
      meta: {
        page,
        pageSize,
        total: matches.length,
        totalPages: Math.ceil(matches.length / pageSize),
      },
    });
  }),

  http.get('*/api/v1/hotels/:hotelId', ({ params }) => {
    if (!HotelParamsSchema.safeParse(params).success) return problem(400, 'Bad Request');
    const hotel = hotels.find(({ id }) => id === params['hotelId']);
    return hotel ? HttpResponse.json(hotel) : problem(404, 'Not Found');
  }),
];
