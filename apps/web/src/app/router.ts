import { createRouter, type RouterHistory } from 'vue-router';

import HotelPage from '#/pages/HotelPage.vue';
import NotFoundPage from '#/pages/NotFoundPage.vue';
import SearchPage from '#/pages/SearchPage.vue';

declare module 'vue-router' {
  interface RouteMeta {
    title: string;
  }
}

export function createAppRouter(history: RouterHistory) {
  const router = createRouter({
    history,
    routes: [
      { path: '/', name: 'search', component: SearchPage, meta: { title: 'Search hotels' } },
      {
        path: '/hotels/:hotelId',
        name: 'hotel',
        component: HotelPage,
        props: true,
        meta: { title: 'Hotel' },
      },
      {
        path: '/:pathMatch(.*)*',
        name: 'not-found',
        component: NotFoundPage,
        meta: { title: 'Page not found' },
      },
    ],
    scrollBehavior: (_to, _from, savedPosition) => savedPosition ?? { top: 0 },
  });

  router.afterEach((to) => {
    document.title = `${to.meta.title} · Vayo`;
  });

  return router;
}
