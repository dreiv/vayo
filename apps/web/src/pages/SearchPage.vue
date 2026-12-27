<script setup lang="ts">
import { useQuery } from '@pinia/colada';
import { computed } from 'vue';

import { fetchHotels, PAGE_SIZE } from '#/api/hotels.ts';

import HotelList from '#/features/search/HotelList.vue';
import LocationFobs from '#/features/search/LocationFobs.vue';
import ResultsPager from '#/features/search/ResultsPager.vue';
import SearchForm from '#/features/search/SearchForm.vue';
import { useSearchState } from '#/features/search/useSearchState.ts';

const { state, search, showPage, correctPage } = useSearchState();

const { data, error, asyncStatus, isPlaceholderData, refetch } = useQuery({
  key: () => ['hotels', state.value.query, state.value.page],
  query: ({ signal }) => fetchHotels(state.value, signal),
  // Keep the last results, and the focused pager button, while the next ones load.
  placeholderData: (previous) => previous,
});

const summary = computed(() => {
  if (!data.value) return error.value ? '' : 'Loading hotels…';
  if (isPlaceholderData.value) return 'Loading hotels…';
  const { total, page, totalPages } = data.value.meta;
  if (total === 0) {
    return state.value.query ? `No hotels match “${state.value.query}”.` : 'No hotels yet.';
  }
  const count = total === 1 ? '1 hotel' : `${total} hotels`;
  return totalPages > 1 ? `${count}, page ${page} of ${totalPages}` : count;
});

// reka-ui emits either the chosen page or, for a URL past the last page, the clamped one.
function changePage(page: number) {
  const pastTheEnd = state.value.page > Math.max(1, data.value?.meta.totalPages ?? 1);
  void (pastTheEnd ? correctPage(page) : showPage(page));
}
</script>

<template>
  <div class="flex flex-col gap-6">
    <div class="flex flex-col gap-4">
      <h1 class="text-3xl font-semibold sm:text-4xl">Find your stay</h1>
      <SearchForm :query="state.query" @search="search" />
      <LocationFobs :query="state.query" @search="search" />
    </div>

    <p role="status" class="text-sm text-muted">{{ summary }}</p>

    <div v-if="error && !data" role="alert" class="rounded-xl border border-line bg-card p-5">
      <p class="mb-3">We could not load the hotels.</p>
      <button type="button" class="button" :disabled="asyncStatus === 'loading'" @click="refetch()">
        Try again
      </button>
    </div>

    <template v-else-if="data">
      <HotelList
        v-if="data.data.length > 0"
        :hotels="data.data"
        :aria-busy="isPlaceholderData"
        :class="{ 'opacity-60': isPlaceholderData }"
      />
      <ResultsPager
        :page="state.page"
        :total="data.meta.total"
        :page-size="PAGE_SIZE"
        :settled="!isPlaceholderData"
        @update:page="changePage"
      />
    </template>
  </div>
</template>
