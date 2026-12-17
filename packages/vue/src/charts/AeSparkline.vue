<script setup lang="ts">
import type { AeChartGap, AeChartSeries } from "@applied-entropy/core/charts";
import AeChart from "./AeChart.vue";

export interface AeSparklineProps {
  title: string;
  series: readonly AeChartSeries[];
  categories?: readonly string[];
  from?: number;
  to?: number;
  gaps?: readonly AeChartGap[];
  width?: number;
  height?: number;
  smooth?: boolean;
}

defineProps<AeSparklineProps>();
</script>

<template>
  <AeChart type="sparkline" v-bind="$props" />
</template>
