<script setup lang="ts">
import { RouterLink, RouterView } from 'vue-router';
</script>

<template>
  <div class="flex min-h-dvh flex-col">
    <header class="border-b border-line bg-card">
      <div class="mx-auto flex max-w-5xl items-baseline gap-3 px-4 py-4 sm:px-6">
        <RouterLink
          :to="{ name: 'search' }"
          class="font-display text-2xl font-semibold tracking-wide text-brand"
        >
          Vayo
        </RouterLink>
        <p class="text-sm text-muted">Stays across Romania</p>
      </div>
    </header>
    <main class="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6">
      <RouterView />
    </main>
  </div>
</template>
