<script setup lang="ts">
import { computed, useSlots } from "vue";
import AeIcon from "./AeIcon.vue";

export type AeStatTrendDirection = "up" | "down" | "flat";
export type AeStatTrendTone = "good" | "bad" | "neutral";

export interface AeStatProps {
  label: string;
  value: string | number;
  unit?: string;
  delta?: string;
  trendDirection?: AeStatTrendDirection;
  trendTone?: AeStatTrendTone;
  trendContext?: string;
}

const props = withDefaults(defineProps<AeStatProps>(), {
  unit: undefined,
  delta: undefined,
  trendDirection: undefined,
  trendTone: "neutral",
  trendContext: undefined,
});

const slots = useSlots();

const hasTrend = computed(() => Boolean(slots.trend || props.delta || props.trendContext));

const trendClass = computed(() => ({
  "ae-stat__trend--good": props.trendTone === "good",
  "ae-stat__trend--bad": props.trendTone === "bad",
}));

const directionIcon = computed(() => {
  if (props.trendDirection === "up") {
    return "arrow-up" as const;
  }
  if (props.trendDirection === "down") {
    return "arrow-down" as const;
  }
  return null;
});

const directionWord = computed(() => {
  if (props.trendDirection === "up") {
    return "Up ";
  }
  if (props.trendDirection === "down") {
    return "Down ";
  }
  return "";
});
</script>

<template>
  <div class="ae-stat">
    <dt class="ae-stat__label">
      <slot name="label">{{ label }}</slot>
    </dt>
    <dd class="ae-stat__value">
      <slot name="value"
        >{{ value }}<span v-if="unit" class="ae-stat__unit">{{ unit }}</span></slot
      >
    </dd>
    <dd v-if="hasTrend" class="ae-stat__trend" :class="trendClass">
      <slot name="trend">
        <span v-if="delta" class="ae-stat__delta">
          <AeIcon v-if="directionIcon" :name="directionIcon" size="sm" />
          <span v-if="directionWord" class="ae-visually-hidden">{{ directionWord }}</span>
          {{ delta }}
        </span>
        <template v-if="trendContext"> {{ trendContext }}</template>
      </slot>
    </dd>
  </div>
</template>
