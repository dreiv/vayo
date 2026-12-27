import {
  HotelListQuerySchema,
  HotelListResponseSchema,
  HotelParamsSchema,
  HotelSchema,
} from '@vayo/contracts';
import type { Database } from '@vayo/db';
import { pageMeta } from '@vayo/domain';
import { Router } from 'express';

import { findHotelById, searchHotels } from '#/hotels/hotels.repository.ts';
import { sendInvalid, sendProblem } from '#/http/problem.ts';

export function createHotelsRouter(db: Database) {
  const router = Router();

  router.get('/', async (req, res) => {
    const query = HotelListQuerySchema.safeParse(req.query);
    if (!query.success) {
      sendInvalid(req, res, query.error);
      return;
    }
    const { items, total } = await searchHotels(db, query.data);
    res.json(HotelListResponseSchema.parse({ data: items, meta: pageMeta(query.data, total) }));
  });

  router.get('/:hotelId', async (req, res) => {
    const params = HotelParamsSchema.safeParse(req.params);
    if (!params.success) {
      sendInvalid(req, res, params.error);
      return;
    }
    const hotel = await findHotelById(db, params.data.hotelId);
    if (!hotel) {
      sendProblem(req, res, 404, { detail: 'Hotel not found' });
      return;
    }
    res.json(HotelSchema.parse(hotel));
  });

  return router;
}
