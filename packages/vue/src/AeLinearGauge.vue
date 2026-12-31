<script setup lang="ts">
import { useId } from "vue";

export interface AeLinearGaugeProps {
  label: string;
  valueText?: string;
  hideLabel?: boolean;
}

withDefaults(defineProps<AeLinearGaugeProps>(), {
  valueText: undefined,
  hideLabel: false,
});

const labelId = `ae-gauge-${useId()}`;
</script>

<template>
  <div class="ae-gauge ae-gauge--linear">
    <div class="ae-gauge__head">
      <span :id="labelId" class="ae-gauge__label" :class="{ 'ae-visually-hidden': hideLabel }">
        {{ label }}
      </span>
      <span class="ae-gauge__value ae-tabular">
        <slot name="value">{{ valueText }}</slot>
      </span>
    </div>
    <slot :label-id="labelId" />
  </div>
</template>
