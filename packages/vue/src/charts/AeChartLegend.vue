<script setup lang="ts">
import type { AeChartLegendItem } from "@applied-entropy/core/charts";

export type AeChartLegendVariant = "default" | "lines" | "list";

export interface AeChartLegendProps {
  items: readonly AeChartLegendItem[];
  variant?: AeChartLegendVariant;
  label?: string;
  gapText?: string;
}

withDefaults(defineProps<AeChartLegendProps>(), {
  variant: "default",
  label: "Series",
  gapText: undefined,
});
</script>

<template>
  <ul
    class="ae-legend"
    :class="{
      'ae-legend--lines': variant === 'lines',
      'ae-legend--list': variant === 'list',
    }"
    :aria-label="label"
  >
    <li
      v-for="(item, idx) in items"
      :key="`${idx}-${item.name}`"
      :data-s="item.seriesIndex || undefined"
    >
      {{ item.name }}
      <span v-if="item.value !== undefined" class="ae-legend__value">{{ item.value }}</span>
    </li>
    <li v-if="gapText">{{ gapText }}</li>
  </ul>
</template>
