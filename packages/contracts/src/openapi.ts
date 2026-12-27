import type * as z from 'zod';
import { createDocument } from 'zod-openapi';

import {
  HotelListQuerySchema,
  HotelListResponseSchema,
  HotelParamsSchema,
  HotelSchema,
} from './hotels.ts';
import { ProblemDetailsSchema } from './problem.ts';

const json = <T extends z.ZodType>(description: string, schema: T) => ({
  description,
  content: { 'application/json': { schema } },
});

const problem = (description: string) => ({
  description,
  content: { 'application/problem+json': { schema: ProblemDetailsSchema } },
});

export const openApiDocument = createDocument({
  openapi: '3.1.0',
  info: { title: 'Vayo API', version: '0.0.0' },
  paths: {
    '/api/v1/hotels': {
      get: {
        requestParams: { query: HotelListQuerySchema },
        responses: {
          '200': json('Matching hotels', HotelListResponseSchema),
          '400': problem('Invalid query'),
          '429': problem('Rate limit exceeded'),
        },
      },
    },
    '/api/v1/hotels/{hotelId}': {
      get: {
        requestParams: { path: HotelParamsSchema },
        responses: {
          '200': json('The hotel', HotelSchema),
          '400': problem('Invalid hotel id'),
          '404': problem('Hotel not found'),
          '429': problem('Rate limit exceeded'),
        },
      },
    },
  },
});
