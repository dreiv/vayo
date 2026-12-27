import { migrate } from 'drizzle-orm/node-postgres/migrator';

import { createDatabase, databaseUrlFromEnv } from './client.ts';
import { migrationsFolder } from './migrations.ts';

const { db, close } = createDatabase(databaseUrlFromEnv());

try {
  await migrate(db, { migrationsFolder });
} finally {
  await close();
}
