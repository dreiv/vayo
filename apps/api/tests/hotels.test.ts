import { HotelListResponseSchema, HotelSchema, ProblemDetailsSchema } from '@vayo/contracts';
import { schema } from '@vayo/db';
import request from 'supertest';
import { afterAll, beforeAll, expect, test } from 'vite-plus/test';

import { createApp } from '#/app.ts';

import { createTestDatabase, type TestDatabase } from './support/database.ts';

const harbourId = '5b0c8f0e-2a4d-4a52-9d5e-6b1f0c3a7e11';
const unknownId = '00000000-0000-4000-8000-000000000000';
let database: TestDatabase;

beforeAll(async () => {
  database = await createTestDatabase();
  await database.db.insert(schema.hotels).values([
    { id: harbourId, name: 'Harbour View', address: '1 Quay Street', location: 'Constanța' },
    { name: 'Old Town Lofts', address: '24 Council Square', location: 'Brașov' },
    { name: '100% Cosy', address: '3 Hill Road', location: 'Sibiu' },
  ]);
}, 30_000);

afterAll(() => database.close());

const get = (path: string) => request(createApp({ db: database.db })).get(path);

async function namesFor(path: string) {
  const res = await get(path);
  return HotelListResponseSchema.parse(res.body).data.map((hotel) => hotel.name);
}

test('lists hotels by name in exactly the contract shape', async () => {
  const res = await get('/api/v1/hotels');
  expect(res.status).toBe(200);
  expect(HotelListResponseSchema.parse(res.body)).toEqual(res.body);
  expect(await namesFor('/api/v1/hotels')).toEqual(['100% Cosy', 'Harbour View', 'Old Town Lofts']);
});

test('filters by name or location, ignoring case', async () => {
  expect(await namesFor('/api/v1/hotels?query=harbour')).toEqual(['Harbour View']);
  expect(await namesFor(`/api/v1/hotels?query=${encodeURIComponent('BRAȘOV')}`)).toEqual([
    'Old Town Lofts',
  ]);
});

test('treats SQL wildcards in the query literally', async () => {
  expect(await namesFor(`/api/v1/hotels?query=${encodeURIComponent('%')}`)).toEqual(['100% Cosy']);
  expect(await namesFor('/api/v1/hotels?query=_')).toEqual([]);
});

test('paginates', async () => {
  const res = await get('/api/v1/hotels?page=2&pageSize=1');
  expect(res.body).toMatchObject({
    data: [{ name: 'Harbour View' }],
    meta: { page: 2, pageSize: 1, total: 3, totalPages: 3 },
  });
});

test('returns one hotel', async () => {
  const res = await get(`/api/v1/hotels/${harbourId}`);
  expect(HotelSchema.parse(res.body)).toEqual(res.body);
});

test.each([
  ['/api/v1/hotels?page=0', 400],
  ['/api/v1/hotels?pageSize=1000', 400],
  ['/api/v1/hotels?query=%00', 400],
  ['/api/v1/hotels/not-a-uuid', 400],
  [`/api/v1/hotels/${unknownId}`, 404],
  ['/api/v1/nowhere', 404],
])('answers %s with a %i problem', async (path, status) => {
  const res = await get(path);
  expect(res.status).toBe(status);
  expect(res.type).toBe('application/problem+json');
  expect(ProblemDetailsSchema.parse(res.body).status).toBe(status);
});

test('limits reads per minute', async () => {
  const agent = request(createApp({ db: database.db, readsPerMinute: 1 }));
  await agent.get('/api/v1/hotels').expect(200);
  const res = await agent.get('/api/v1/hotels').expect(429);
  expect(res.type).toBe('application/problem+json');
});

test('allows only the configured origins', async () => {
  const app = createApp({ db: database.db, corsOrigins: ['http://localhost:5173'] });
  const allowed = await request(app).get('/api/v1/hotels').set('Origin', 'http://localhost:5173');
  const other = await request(app).get('/api/v1/hotels').set('Origin', 'https://evil.test');
  expect(allowed.headers['access-control-allow-origin']).toBe('http://localhost:5173');
  expect(other.headers['access-control-allow-origin']).toBeUndefined();
});

test('serves health and the OpenAPI document', async () => {
  const app = createApp({ db: database.db });
  await request(app).get('/health').expect(200, { status: 'ok' });
  const res = await request(app).get('/openapi.json').expect(200);
  expect(res.body).toMatchObject({ openapi: '3.1.0' });
});
