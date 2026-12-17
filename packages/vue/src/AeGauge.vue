<script setup lang="ts">
import { computeGaugeGeometry, type AeAlertTone, type AeSize } from "@applied-entropy/core";
import { computed } from "vue";

export interface AeGaugeProps {
  value: number;
  min?: number;
  max?: number;
  tone?: AeAlertTone;
  size?: AeSize;
  strokeWidth?: number;
  sweepAngle?: number;
  label?: string;
  unit?: string;
  valueText?: string;
  displayValue?: string;
}

const props = withDefaults(defineProps<AeGaugeProps>(), {
  min: 0,
  max: 100,
  tone: "info",
  size: "md",
  strokeWidth: 8,
  sweepAngle: 270,
  label: undefined,
  unit: undefined,
  valueText: undefined,
  displayValue: undefined,
});

const geometry = computed(() =>
  computeGaugeGeometry({
    value: props.value,
    min: props.min,
    max: props.max,
    strokeWidth: props.strokeWidth,
    sweepAngle: props.sweepAngle,
  }),
);

const rotateTransform = computed(
  () => `rotate(${geometry.value.startAngle} ${geometry.value.center} ${geometry.value.center})`,
);

const classes = computed(() => [
  "ae-gauge",
  `ae-gauge--${props.tone}`,
  props.size !== "md" ? `ae-gauge--${props.size}` : undefined,
]);

const formattedValue = computed(() => {
  if (props.displayValue !== undefined) {
    return props.displayValue;
  }
  if (props.unit) {
    return String(Math.round(geometry.value.clampedValue));
  }
  return `${Math.round(geometry.value.percent)}%`;
});
</script>

<template>
  <div
    :class="classes"
    role="meter"
    :aria-label="label"
    :aria-valuemin="min"
    :aria-valuemax="max"
    :aria-valuenow="geometry.clampedValue"
    :aria-valuetext="valueText"
  >
    <div class="ae-gauge__dial">
      <svg
        class="ae-gauge__svg"
        :viewBox="`0 0 ${geometry.viewBoxSize} ${geometry.viewBoxSize}`"
        aria-hidden="true"
      >
        <circle
          class="ae-gauge__track"
          :cx="geometry.center"
          :cy="geometry.center"
          :r="geometry.radius"
          :stroke-width="geometry.strokeWidth"
          :stroke-dasharray="geometry.trackDashArray"
          :transform="rotateTransform"
        />
        <circle
          class="ae-gauge__arc"
          :cx="geometry.center"
          :cy="geometry.center"
          :r="geometry.radius"
          :stroke-width="geometry.strokeWidth"
          :stroke-dasharray="geometry.arcDashArray"
          :stroke-dashoffset="geometry.dashOffset.toFixed(3)"
          :transform="rotateTransform"
        />
      </svg>
      <div class="ae-gauge__readout">
        <span class="ae-gauge__value">
          <slot>{{ formattedValue }}</slot>
        </span>
        <span v-if="unit" class="ae-gauge__unit">{{ unit }}</span>
      </div>
    </div>
    <span v-if="label" class="ae-gauge__label">{{ label }}</span>
  </div>
</template>
