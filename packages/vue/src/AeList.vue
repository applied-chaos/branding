<script setup lang="ts">
export interface AeListProps {
  flush?: boolean;
  label?: string;
}

defineProps<AeListProps>();
</script>

<template>
  <ul class="ae-list" :class="{ 'ae-list--flush': flush }" :aria-label="label">
    <slot />
  </ul>
</template>
