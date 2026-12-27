import * as z from 'zod';

export const HotelSchema = z
  .object({
    id: z.uuid(),
    name: z.string().min(1),
    address: z.string(),
    location: z.string(),
    description: z.string(),
  })
  .meta({ id: 'Hotel' });

export type Hotel = z.infer<typeof HotelSchema>;

export const HotelListQuerySchema = z.object({
  query: z
    .string()
    .trim()
    .max(100)
    // Postgres text cannot hold NUL, so reject it here instead of failing with a 500.
    .refine((value) => !value.includes('\0'), 'Must not contain NUL characters')
    .default(''),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(20),
});

export type HotelListQuery = z.infer<typeof HotelListQuerySchema>;

export const PageMetaSchema = z
  .object({
    page: z.int().min(1),
    pageSize: z.int().min(1),
    total: z.int().min(0),
    totalPages: z.int().min(0),
  })
  .meta({ id: 'PageMeta' });

export const HotelListResponseSchema = z
  .object({ data: z.array(HotelSchema), meta: PageMetaSchema })
  .meta({ id: 'HotelList' });

export type HotelListResponse = z.infer<typeof HotelListResponseSchema>;

export const HotelParamsSchema = z.object({ hotelId: z.uuid() });
