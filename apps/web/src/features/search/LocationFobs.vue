<script setup lang="ts">
import { ToggleGroupItem, ToggleGroupRoot } from 'reka-ui';

import { LOCATIONS } from './search-query.ts';

defineProps<{ query: string }>();
const emit = defineEmits<{ search: [query: string] }>();

// Pressing the active fob again releases it, and reka-ui then reports no value.
function choose(value: unknown) {
  emit('search', typeof value === 'string' ? value : '');
}
</script>

<template>
  <ToggleGroupRoot
    type="single"
    aria-label="Towns"
    class="flex flex-wrap gap-2"
    :model-value="query"
    @update:model-value="choose"
  >
    <ToggleGroupItem v-for="location in LOCATIONS" :key="location" :value="location" class="fob">
      {{ location }}
    </ToggleGroupItem>
  </ToggleGroupRoot>
</template>
