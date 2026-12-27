import { PiniaColada } from '@pinia/colada';
import { createPinia } from 'pinia';
import { render } from 'vitest-browser-vue';

import { createMemoryHistory } from 'vue-router';

import App from '#/App.vue';
import { createAppRouter } from '#/app/router.ts';

/** The whole app as main.ts wires it, opened at `path`, with its history in memory. */
export async function renderApp(path = '/') {
  const router = createAppRouter(createMemoryHistory());
  await router.push(path);
  const screen = await render(App, {
    global: { plugins: [createPinia(), PiniaColada, router] },
  });
  return { screen, router };
}
