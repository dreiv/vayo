import { drizzle } from 'drizzle-orm/node-postgres';
import type { PgDatabase, PgQueryResultHKT } from 'drizzle-orm/pg-core';
import { Pool } from 'pg';

import * as schema from './schema.ts';

export type Database = PgDatabase<PgQueryResultHKT, typeof schema>;

export function createDatabase(connectionString: string) {
  const pool = new Pool({ connectionString });
  pool.on('error', (error) => {
    console.error('postgres pool error', error);
  });
  return { db: drizzle(pool, { schema }), close: () => pool.end() };
}

export function databaseUrlFromEnv() {
  const url = process.env.DATABASE_URL;
  if (!url)
    throw new Error('DATABASE_URL is not set (copy apps/api/.env.example to apps/api/.env)');
  return url;
}
