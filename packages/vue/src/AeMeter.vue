<script setup lang="ts">
import { clamp, computeMeterPercent, type AeSize } from "@applied-entropy/core";
import { computed } from "vue";

export interface AeMeterProps {
  value: number;
  min?: number;
  max?: number;
  low?: number;
  high?: number;
  optimum?: number;
  size?: AeSize;
  label?: string;
  valueText?: string;
}

const props = withDefaults(defineProps<AeMeterProps>(), {
  min: 0,
  max: 100,
  low: undefined,
  high: undefined,
  optimum: undefined,
  size: "md",
  label: undefined,
  valueText: undefined,
});

const clampedValue = computed(() =>
  props.max > props.min ? clamp(props.value, props.min, props.max) : props.min,
);

const percent = computed(() => computeMeterPercent(clampedValue.value, props.min, props.max));

const classes = computed(() => [
  "ae-meter",
  props.size !== "md" ? `ae-meter--${props.size}` : undefined,
]);

const fallbackText = computed(() => props.valueText ?? `${Math.round(percent.value)}%`);
</script>

<template>
  <meter
    :class="classes"
    :value="clampedValue"
    :min="min"
    :max="max"
    :low="low"
    :high="high"
    :optimum="optimum"
    :aria-label="label"
  >
    {{ fallbackText }}
  </meter>
</template>
