import { PiniaColada } from '@pinia/colada';
import { setup, type Preview } from '@storybook/vue3-vite';
import type { RequestHandler } from 'msw';
import { createPinia } from 'pinia';
import { createMemoryHistory } from 'vue-router';

import { createAppRouter } from '../src/app/router.ts';
import { failUnmockedApiCalls, worker } from '../src/mocks/browser.ts';
import '../src/styles/main.css';

// Every story gets its own router (opened at `parameters.route`), Pinia and query cache.
setup(async (app, context) => {
  const router = createAppRouter(createMemoryHistory());
  await router.push(String(context?.parameters['route'] ?? '/'));
  await router.isReady();
  app.use(createPinia()).use(PiniaColada).use(router);
});

const preview: Preview = {
  parameters: {
    controls: { expanded: true },
    options: { showPanel: false },
  },
  decorators: [],
  // Start MSW once for the whole preview iframe; unmocked API calls are a bug.
  beforeAll: async () => {
    await worker.start({ quiet: true, onUnhandledFrame: failUnmockedApiCalls });
  },
  beforeEach: ({ parameters }) => {
    // A story overrides the shared handlers with `parameters.msw`.
    worker.resetHandlers();
    const overrides: RequestHandler[] | undefined = parameters['msw'];
    if (overrides) worker.use(...overrides);
  },
  // Runs after each story's `play` settles: the visual harness waits on this signal.
  afterEach: ({ id }) => {
    document.body.dataset.storyReady = id;
  },
};

export default preview;
