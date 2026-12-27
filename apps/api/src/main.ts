import { createDatabase } from '@vayo/db';

import { createApp } from '#/app.ts';
import { loadConfig } from '#/config.ts';

const config = loadConfig();
const { db, close } = createDatabase(config.DATABASE_URL);

const server = createApp({
  db,
  corsOrigins: config.CORS_ALLOWED_ORIGINS,
  trustProxy: config.TRUST_PROXY,
}).listen(config.PORT, (error) => {
  if (error) throw error;
  process.stdout.write(`api on http://localhost:${config.PORT}\n`);
});

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.once(signal, () => {
    server.close(() => void close());
  });
}
