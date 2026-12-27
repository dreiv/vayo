import { openApiDocument } from '@vayo/contracts/openapi';
import type { Database } from '@vayo/db';
import cors from 'cors';
import express from 'express';
import { rateLimit } from 'express-rate-limit';

import { createHotelsRouter } from '#/hotels/hotels.router.ts';
import { errorHandler, notFound, sendProblem } from '#/http/problem.ts';

export interface AppOptions {
  db: Database;
  corsOrigins?: string[];
  trustProxy?: number;
  readsPerMinute?: number;
}

export function createApp({
  db,
  corsOrigins = [],
  trustProxy = 0,
  readsPerMinute = 100,
}: AppOptions) {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', trustProxy);

  app.get('/health', (_req, res) => {
    res.json({ status: 'ok' });
  });
  app.get('/openapi.json', (_req, res) => {
    res.json(openApiDocument);
  });

  const api = express.Router();
  api.use(cors({ origin: corsOrigins }));
  api.use(
    rateLimit({
      windowMs: 60_000,
      limit: readsPerMinute,
      standardHeaders: 'draft-6',
      legacyHeaders: false,
      handler: (req, res) => {
        sendProblem(req, res, 429);
      },
    }),
  );
  api.use('/hotels', createHotelsRouter(db));
  app.use('/api/v1', api);

  app.use(notFound);
  app.use(errorHandler);
  return app;
}
