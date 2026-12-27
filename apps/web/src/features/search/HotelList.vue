<script setup lang="ts">
import type { Hotel } from '@vayo/contracts';
import { RouterLink } from 'vue-router';

defineProps<{ hotels: Hotel[] }>();
</script>

<template>
  <ul class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
    <li
      v-for="hotel in hotels"
      :key="hotel.id"
      class="relative flex flex-col gap-2 rounded-xl border border-line bg-card p-5 focus-within:border-brass hover:border-brass"
    >
      <p class="text-xs font-semibold tracking-wider text-brass uppercase">{{ hotel.location }}</p>
      <h2 class="text-xl font-semibold">
        <!-- The stretched ::after makes the whole card clickable. -->
        <RouterLink
          :to="{ name: 'hotel', params: { hotelId: hotel.id } }"
          class="after:absolute after:inset-0"
        >
          {{ hotel.name }}
        </RouterLink>
      </h2>
      <p class="text-sm text-muted">{{ hotel.address }}</p>
      <p class="text-sm">{{ hotel.description }}</p>
    </li>
  </ul>
</template>
