import { shallowRef, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { useLastSearch } from './last-search.ts';
import { parseSearchQuery, toLocationQuery, type SearchState } from './search-query.ts';

const searchRoute = (state: SearchState) => ({ name: 'search', query: toLocationQuery(state) });

/** Search state lives in the URL (D6). The route only drives it on the search page. */
export function useSearchState() {
  const route = useRoute();
  const router = useRouter();
  const lastSearch = useLastSearch();
  const state = shallowRef<SearchState>({ query: '', page: 1 });

  watch(
    () => route.query,
    (query) => {
      // While leaving, this component is still alive but the URL already belongs to the next page.
      if (route.name !== 'search') return;
      state.value = parseSearchQuery(query);

      lastSearch.query = toLocationQuery(state.value);
    },
    { immediate: true },
  );

  return {
    state,
    /** A new search always starts on page 1. */
    search: (query: string) => router.push(searchRoute({ query, page: 1 })),
    showPage: (page: number) => router.push(searchRoute({ query: state.value.query, page })),
    /** Corrects an out-of-range page without adding a history entry. */
    correctPage: (page: number) => router.replace(searchRoute({ query: state.value.query, page })),
  };
}
