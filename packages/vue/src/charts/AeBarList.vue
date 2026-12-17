<script setup lang="ts">
import type { AeBarListItemInput } from "@applied-entropy/core/charts";
import AeChart from "./AeChart.vue";

export interface AeBarListProps {
  title: string;
  items: readonly AeBarListItemInput[];
  max?: number;
  unit?: string;
  locale?: string | null;
  categoryLabel?: string;
  valueLabel?: string;
  table?: boolean;
  tableLabel?: string;
  loading?: boolean;
  emptyTitle?: string;
  emptyText?: string;
}

defineProps<AeBarListProps>();
</script>

<template>
  <AeChart type="barlist" v-bind="$props" />
</template>
