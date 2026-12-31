<script setup lang="ts">
export interface AeStackbarsProps {
  stacked?: boolean;
}

defineProps<AeStackbarsProps>();
</script>

<template>
  <ul class="ae-stackbars" :class="{ 'ae-stackbars--stacked': stacked }">
    <slot />
  </ul>
</template>
