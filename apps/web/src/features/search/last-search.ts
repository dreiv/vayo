import { defineStore } from 'pinia';
import { shallowRef } from 'vue';
import type { LocationQueryRaw } from 'vue-router';

/** Lets the hotel page link back to the search that led there. */
export const useLastSearch = defineStore('last-search', () => {
  const query = shallowRef<LocationQueryRaw>({});
  return { query };
});
