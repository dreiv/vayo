import request from 'supertest';
import { expect, test } from 'vite-plus/test';

import { createApp } from '#/app.ts';

test('GET /health returns ok', async () => {
  const res = await request(createApp()).get('/health');
  expect(res.status).toBe(200);
  expect(res.body).toEqual({ status: 'ok' });
});
