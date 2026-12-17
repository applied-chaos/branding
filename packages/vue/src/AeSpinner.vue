<script setup lang="ts">
import type { AeSize } from "@applied-entropy/core";
import { computed } from "vue";

export interface AeSpinnerProps {
  size?: AeSize;
  accent?: boolean;
  label?: string;
  decorative?: boolean;
}

const props = withDefaults(defineProps<AeSpinnerProps>(), {
  size: "md",
  accent: false,
  label: "Loading",
  decorative: false,
});

const classes = computed(() => [
  "ae-spinner",
  props.size !== "md" ? `ae-spinner--${props.size}` : undefined,
  props.accent ? "ae-spinner--accent" : undefined,
]);
</script>

<template>
  <span
    :class="classes"
    :role="decorative ? undefined : 'status'"
    :aria-hidden="decorative ? 'true' : undefined"
  >
    <span v-if="!decorative" class="ae-visually-hidden">{{ label }}</span>
  </span>
</template>
