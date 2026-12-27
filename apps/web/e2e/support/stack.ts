// Builds the web app and serves it against the real API and a freshly filled, disposable
// database. Playwright and Lighthouse CI both start this.
import { spawn, spawnSync } from 'node:child_process';
import { setTimeout as sleep } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';

import { schema } from '@vayo/db';
import { recreateDatabase } from '@vayo/db/testing';
import { preview } from 'vite';

import { hotels } from '../../src/mocks/data.ts';
import { API_PORT, DATABASE_URL, WEB_PORT } from './config.ts';

const built = spawnSync('vp build', { shell: true, stdio: 'inherit' });
if (built.status !== 0) process.exit(built.status ?? 1);

const { db, close } = await recreateDatabase(DATABASE_URL);
await db.insert(schema.hotels).values(hotels);
await close();

const api = spawn(
  process.execPath,
  [fileURLToPath(new URL('../../../api/src/main.ts', import.meta.url))],
  { stdio: 'inherit', env: { ...process.env, DATABASE_URL, PORT: String(API_PORT) } },
);
// Half a stack is no stack.
api.on('exit', (code) => process.exit(code ?? 1));
process.on('exit', () => api.kill());

const apiIsUp = () =>
  fetch(`http://localhost:${API_PORT}/health`).then(
    (response) => response.ok,
    () => false,
  );
// Polling is sequential by nature.
// oxlint-disable-next-line no-await-in-loop
while (!(await apiIsUp())) await sleep(100);

// Read by vite.config.ts, which the preview server loads next.
process.env['API_PROXY_TARGET'] = `http://localhost:${API_PORT}`;
await preview({ preview: { port: WEB_PORT, strictPort: true } });
process.stdout.write('e2e stack ready\n');
