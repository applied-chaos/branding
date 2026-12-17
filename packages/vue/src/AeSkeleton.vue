<script setup lang="ts">
import type { AeSkeletonVariant } from "@applied-entropy/core";
import { computed } from "vue";

export interface AeSkeletonProps {
  variant?: AeSkeletonVariant;
  width?: string;
  height?: string;
  lines?: number;
  label?: string;
}

const props = withDefaults(defineProps<AeSkeletonProps>(), {
  variant: "text",
  width: undefined,
  height: undefined,
  lines: 2,
  label: undefined,
});

const customStyle = computed(() => {
  const style: Record<string, string> = {};
  if (props.width) {
    style.width = props.width;
  }
  if (props.height) {
    style.height = props.height;
  }
  return style;
});

const lineCount = computed(() => Math.max(1, Math.floor(props.lines)));
</script>

<template>
  <div v-if="variant === 'row'" class="ae-skeleton-row" aria-busy="true">
    <span class="ae-skeleton ae-skeleton--avatar" aria-hidden="true" />
    <div class="ae-skeleton-row__lines">
      <span
        v-for="index in lineCount"
        :key="index"
        class="ae-skeleton ae-skeleton--text"
        :style="{ width: index === 1 ? '50%' : '80%' }"
        aria-hidden="true"
      />
    </div>
    <p v-if="label" class="ae-visually-hidden" role="status">{{ label }}</p>
  </div>
  <div v-else-if="variant === 'card'" class="ae-skeleton-card" aria-busy="true">
    <span class="ae-skeleton ae-skeleton--block" aria-hidden="true" />
    <span class="ae-skeleton ae-skeleton--title" aria-hidden="true" />
    <span
      v-for="index in lineCount"
      :key="index"
      class="ae-skeleton ae-skeleton--text"
      :style="index === lineCount && lineCount > 1 ? { width: '60%' } : undefined"
      aria-hidden="true"
    />
    <p v-if="label" class="ae-visually-hidden" role="status">{{ label }}</p>
  </div>
  <span
    v-else
    :class="['ae-skeleton', `ae-skeleton--${variant}`]"
    :style="customStyle"
    aria-hidden="true"
  />
</template>
