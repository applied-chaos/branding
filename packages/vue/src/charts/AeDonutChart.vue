<script setup lang="ts">
import type { AeDonutSegmentInput } from "@applied-entropy/core/charts";
import AeChart from "./AeChart.vue";

export interface AeDonutChartProps {
  title: string;
  segments: readonly AeDonutSegmentInput[];
  totalLabel?: string;
  caption?: string;
  unit?: string;
  locale?: string | null;
  legend?: boolean;
  legendLabel?: string;
  categoryLabel?: string;
  valueLabel?: string;
  table?: boolean;
  tableLabel?: string;
  loading?: boolean;
  emptyTitle?: string;
  emptyText?: string;
}

withDefaults(defineProps<AeDonutChartProps>(), {
  totalLabel: undefined,
  caption: undefined,
  unit: undefined,
  locale: undefined,
  legend: true,
  legendLabel: undefined,
  categoryLabel: undefined,
  valueLabel: undefined,
  table: false,
  tableLabel: undefined,
  loading: false,
  emptyTitle: undefined,
  emptyText: undefined,
});
</script>

<template>
  <AeChart type="donut" v-bind="$props" />
</template>
