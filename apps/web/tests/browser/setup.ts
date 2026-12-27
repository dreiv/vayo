import { afterAll, afterEach, beforeAll } from 'vite-plus/test';

import { cleanup } from 'vitest-browser-vue';

import { failUnmockedApiCalls, worker } from '#/mocks/browser.ts';
import '#/styles/main.css';

beforeAll(async () => {
  // index.html declares the language; the test page does not.
  document.documentElement.lang = 'en';
  await worker.start({ quiet: true, onUnhandledFrame: failUnmockedApiCalls });
});

afterEach(() => {
  cleanup();
  worker.resetHandlers();
});

afterAll(() => {
  void worker.stop();
});
