<script setup lang="ts">
export interface AeTimelineProps {
  label?: string;
}

defineProps<AeTimelineProps>();
</script>

<template>
  <ol class="ae-timeline" :aria-label="label">
    <slot />
  </ol>
</template>
