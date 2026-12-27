<script setup lang="ts">
import { RouterLink } from 'vue-router';
</script>

<template>
  <h1 class="text-3xl font-semibold">Page not found</h1>
  <p class="mt-3"><RouterLink :to="{ name: 'search' }" class="link">Search hotels</RouterLink></p>
</template>
