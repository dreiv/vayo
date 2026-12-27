<script setup lang="ts">
import {
  PaginationEllipsis,
  PaginationList,
  PaginationListItem,
  PaginationNext,
  PaginationPrev,
  PaginationRoot,
} from 'reka-ui';

defineProps<{
  page: number;
  total: number;
  pageSize: number;
  /** False while `total` still belongs to the previous search, so it must not clamp `page`. */
  settled: boolean;
}>();
const emit = defineEmits<{ 'update:page': [page: number] }>();
</script>

<template>
  <!-- Stays mounted with a single page, so that clamp-page can still correct the URL. -->
  <PaginationRoot
    :page="page"
    :total="total"
    :items-per-page="pageSize"
    :sibling-count="1"
    :clamp-page="settled"
    show-edges
    aria-label="Result pages"
    :class="{ hidden: total <= pageSize }"
    @update:page="emit('update:page', $event)"
  >
    <PaginationList v-slot="{ items }" class="flex flex-wrap items-center justify-center gap-2">
      <PaginationPrev class="pager-item">Previous</PaginationPrev>
      <template v-for="(item, index) in items">
        <PaginationListItem
          v-if="item.type === 'page'"
          :key="`page-${item.value}`"
          :value="item.value"
          class="pager-item"
        >
          {{ item.value }}
        </PaginationListItem>
        <PaginationEllipsis v-else :key="`gap-${index}`" class="px-1 text-muted">
          …
        </PaginationEllipsis>
      </template>
      <PaginationNext class="pager-item">Next</PaginationNext>
    </PaginationList>
  </PaginationRoot>
</template>
