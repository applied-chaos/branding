<script setup lang="ts">
import type { AeFormGridColumns } from "@applied-entropy/core";
import { computed } from "vue";

export interface AeFormGridProps {
  columns?: AeFormGridColumns;
  as?: "div" | "form";
}

const props = withDefaults(defineProps<AeFormGridProps>(), {
  columns: 1,
  as: "div",
});

const classes = computed(() => [
  "ae-form-grid",
  props.columns === 2 ? "ae-form-grid--2" : undefined,
  props.columns === 3 ? "ae-form-grid--3" : undefined,
]);
</script>

<template>
  <component :is="as" :class="classes">
    <slot />
  </component>
</template>
