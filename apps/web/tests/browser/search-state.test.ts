import { createPinia } from 'pinia';
import { describe, expect, it } from 'vite-plus/test';
import { render } from 'vitest-browser-vue';
import { defineComponent, nextTick } from 'vue';
import { createMemoryHistory } from 'vue-router';

import { createAppRouter } from '#/app/router.ts';
import { useLastSearch } from '#/features/search/last-search.ts';
import { useSearchState } from '#/features/search/useSearchState.ts';

// RouterView unmounts the search page before its watcher runs, so the whole-app tests never
// reach the route guard. A page that stays mounted while leaving (a transition, KeepAlive) does.
const StaysMounted = defineComponent({
  setup() {
    useSearchState();
    return () => null;
  },
});

describe('useSearchState', () => {
  it('ignores the URL of another page while still mounted (D6)', async () => {
    const router = createAppRouter(createMemoryHistory());
    await router.push('/?query=guest&page=2');
    const pinia = createPinia();
    await render(StaysMounted, { global: { plugins: [pinia, router] } });

    await router.push('/nowhere');
    await nextTick();

    expect(useLastSearch(pinia).query).toEqual({ query: 'guest', page: '2' });
  });
});
