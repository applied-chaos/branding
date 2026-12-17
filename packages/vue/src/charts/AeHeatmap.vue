<script setup lang="ts">
import type { AeHeatmapCellInput } from "@applied-entropy/core/charts";
import AeChart from "./AeChart.vue";

export interface AeHeatmapProps {
  title: string;
  cells: readonly AeHeatmapCellInput[];
  valueLabel?: string;
  unit?: string;
  locale?: string | null;
  timeZone?: string;
  thresholds?: readonly [number, number, number, number];
  fewerLabel?: string;
  moreLabel?: string;
  table?: boolean;
  tableLabel?: string;
  loading?: boolean;
  emptyTitle?: string;
  emptyText?: string;
}

defineProps<AeHeatmapProps>();
</script>

<template>
  <AeChart type="heatmap" v-bind="$props" />
</template>
