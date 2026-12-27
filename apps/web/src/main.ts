import { PiniaColada } from '@pinia/colada';
import { createPinia } from 'pinia';
import { createApp } from 'vue';
import { createWebHistory } from 'vue-router';

import App from './App.vue';
import { createAppRouter } from './app/router.ts';
import './styles/main.css';

// `pnpm dev:mock` runs the app without the API. Other builds leave the mocks out.
if (import.meta.env.MODE === 'mock') {
  const { worker } = await import('./mocks/browser.ts');
  await worker.start({ onUnhandledFrame: 'bypass' });
}

createApp(App)
  .use(createPinia())
  .use(PiniaColada)
  .use(createAppRouter(createWebHistory(import.meta.env.BASE_URL)))
  .mount('#app');
