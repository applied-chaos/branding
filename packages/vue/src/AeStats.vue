<script setup lang="ts">
export interface AeStatsProps {
  label?: string;
}

defineProps<AeStatsProps>();
</script>

<template>
  <dl class="ae-stats" :aria-label="label">
    <slot />
  </dl>
</template>
