import { defineStore } from 'pinia';
import { shallowRef } from 'vue';
import type { LocationQueryRaw } from 'vue-router';

export const useLastSearch = defineStore('last-search', () => {
  const query = shallowRef<LocationQueryRaw>({});
  return { query };
});
