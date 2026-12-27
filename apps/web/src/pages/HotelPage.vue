<script setup lang="ts">
import { useQuery } from '@pinia/colada';
import { computed, watchEffect } from 'vue';
import { RouterLink } from 'vue-router';

import { ApiError } from '#/api/client.ts';
import { fetchHotel } from '#/api/hotels.ts';
import { useLastSearch } from '#/features/search/last-search.ts';

// A prop, not the live route: it keeps its value while the visitor navigates away.
const props = defineProps<{ hotelId: string }>();

const lastSearch = useLastSearch();
const { data: hotel, error } = useQuery({
  key: () => ['hotel', props.hotelId],
  query: ({ signal }) => fetchHotel(props.hotelId, signal),
  // D7: an error stays until the visitor acts, so nothing retries behind their back.
  refetchOnWindowFocus: false,
  refetchOnReconnect: false,
});

// The API answers 400 to an id that is not a UUID. There is no such hotel either.
const notFound = computed(
  () => error.value instanceof ApiError && [400, 404].includes(error.value.status),
);
const errorTitle = computed(() =>
  notFound.value ? 'Hotel not found' : 'We could not load this hotel',
);

// The router sets a generic title first; name the page once we know what it shows.
watchEffect(() => {
  if (hotel.value) document.title = `${hotel.value.name} · Vayo`;
  else if (error.value) document.title = `${errorTitle.value} · Vayo`;
});
</script>

<template>
  <div class="flex flex-col gap-6">
    <RouterLink :to="{ name: 'search', query: lastSearch.query }" class="link self-start">
      <span aria-hidden="true">←</span> Back to search
    </RouterLink>

    <article v-if="hotel" class="rounded-xl border border-line bg-card p-6 sm:p-8">
      <p class="text-xs font-semibold tracking-wider text-brass uppercase">{{ hotel.location }}</p>
      <h1 class="mt-1 text-3xl font-semibold sm:text-4xl">{{ hotel.name }}</h1>
      <p class="mt-2 text-muted">{{ hotel.address }}</p>
      <p class="mt-4 max-w-prose">{{ hotel.description }}</p>
    </article>

    <div v-else-if="error" role="alert">
      <h1 class="text-2xl font-semibold">{{ errorTitle }}</h1>
      <p class="mt-2 text-muted">
        {{
          notFound ? 'It may have been removed, or the link is wrong.' : 'Please try again later.'
        }}
      </p>
    </div>

    <p v-else role="status" class="text-muted">Loading hotel…</p>
  </div>
</template>
