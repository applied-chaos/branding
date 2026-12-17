<script setup lang="ts">
import {
  clamp,
  computeProgressPercent,
  type AeAlertTone,
  type AeSize,
} from "@applied-entropy/core";
import { computed } from "vue";

export interface AeProgressProps {
  value?: number;
  max?: number;
  tone?: AeAlertTone;
  size?: AeSize;
  label?: string;
  valueText?: string;
}

const props = withDefaults(defineProps<AeProgressProps>(), {
  value: undefined,
  max: 100,
  tone: "info",
  size: "md",
  label: undefined,
  valueText: undefined,
});

const normalizedMax = computed(() => (props.max > 0 ? props.max : 100));
const isIndeterminate = computed(() => props.value === undefined || !Number.isFinite(props.value));
const normalizedValue = computed(() =>
  isIndeterminate.value ? undefined : clamp(props.value!, 0, normalizedMax.value),
);
const percent = computed(() => computeProgressPercent(normalizedValue.value, normalizedMax.value));

const classes = computed(() => [
  "ae-progress",
  props.size !== "md" ? `ae-progress--${props.size}` : undefined,
  props.tone !== "info" ? `ae-progress--${props.tone}` : undefined,
]);

const fallbackText = computed(() => {
  if (props.valueText) {
    return props.valueText;
  }
  if (percent.value === null) {
    return "";
  }
  return `${Math.round(percent.value)}%`;
});
</script>

<template>
  <progress
    :class="classes"
    :max="isIndeterminate ? undefined : normalizedMax"
    :value="normalizedValue"
    :aria-label="label"
    :aria-valuetext="valueText"
  >
    {{ fallbackText }}
  </progress>
</template>
