<script setup lang="ts">
import { shallowRef, watch } from 'vue';

const props = defineProps<{ query: string }>();
const emit = defineEmits<{ search: [query: string] }>();

const draft = shallowRef('');
// Follow the URL: back and forward, or a location fob.
watch(
  () => props.query,
  (query) => {
    draft.value = query;
  },
  { immediate: true },
);
</script>

<template>
  <form role="search" class="flex gap-2" @submit.prevent="emit('search', draft)">
    <label for="hotel-search" class="sr-only">Hotel name or town</label>
    <input
      id="hotel-search"
      v-model="draft"
      type="search"
      maxlength="100"
      autocomplete="off"
      placeholder="Hotel name or town"
      class="min-w-0 flex-1 rounded-lg border border-line bg-card px-4 py-2.5 placeholder:text-muted"
    />

    <button type="submit" class="button">Search</button>
  </form>
</template>
