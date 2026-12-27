import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { Client } from 'pg';

import { createDatabase } from './client.ts';
import { migrationsFolder } from './migrations.ts';

// The name guard stops a wrong URL from wiping real data.
const DISPOSABLE = /^\w+_(e2e|test)$/;

/** Drops the database in `url` if it exists, creates it again and applies the migrations. */
export async function recreateDatabase(url: string) {
  const name = new URL(url).pathname.slice(1);
  if (!DISPOSABLE.test(name)) {
    throw new Error(`Refusing to recreate "${name}": the name must end in _e2e or _test`);
  }
  const maintenance = new URL(url);
  maintenance.pathname = '/postgres';
  const client = new Client({ connectionString: maintenance.href });
  await client.connect();
  try {
    await client.query(`DROP DATABASE IF EXISTS "${name}" WITH (FORCE)`);
    await client.query(`CREATE DATABASE "${name}"`);
  } finally {
    await client.end();
  }
  const database = createDatabase(url);
  await migrate(database.db, { migrationsFolder });
  return database;
}
