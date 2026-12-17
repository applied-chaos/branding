<script setup lang="ts">
import { computeRangePercent, formatRangeValue } from "@applied-entropy/core";
import { computed, useAttrs, useId, type StyleValue } from "vue";
import { useFieldControl } from "./composables/useFieldContext.js";

defineOptions({ inheritAttrs: false });

export interface AeRangeProps {
  id?: string;
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  formatValue?: (value: number) => string;
  showValue?: boolean;
  showScale?: boolean;
  minLabel?: string;
  maxLabel?: string;
  name?: string;
  disabled?: boolean;
  ariaDescribedby?: string;
}

const props = withDefaults(defineProps<AeRangeProps>(), {
  id: undefined,
  min: 0,
  max: 100,
  step: 1,
  unit: undefined,
  formatValue: undefined,
  showValue: true,
  showScale: false,
  minLabel: undefined,
  maxLabel: undefined,
  name: undefined,
  disabled: undefined,
  ariaDescribedby: undefined,
});

const model = defineModel<number>({ default: 0 });
const attrs = useAttrs();
const fallbackId = useId();

const control = useFieldControl({
  id: () => props.id,
  ariaDescribedby: () => props.ariaDescribedby ?? (attrs["aria-describedby"] as string | undefined),
  disabled: () => props.disabled,
});

const inputId = computed(() => control.id.value ?? `ae-range-${fallbackId}`);
const rootStyle = computed(() => attrs.style as StyleValue);

const inputAttrs = computed(() => {
  const { class: _class, style: _style, "aria-describedby": _desc, ...rest } = attrs;
  return rest;
});

const percent = computed(() => computeRangePercent(model.value, props.min, props.max));
const formattedValue = computed(() =>
  props.formatValue ? props.formatValue(model.value) : formatRangeValue(model.value, props.unit),
);
const resolvedMinLabel = computed(() => props.minLabel ?? formatRangeValue(props.min, props.unit));
const resolvedMaxLabel = computed(() => props.maxLabel ?? formatRangeValue(props.max, props.unit));

function onInput(event: Event): void {
  model.value = Number((event.target as HTMLInputElement).value);
}
</script>

<template>
  <div v-if="showScale" :class="['ae-range-wrap', attrs.class]" :style="rootStyle">
    <div class="ae-range-row">
      <input
        v-bind="inputAttrs"
        :id="inputId"
        class="ae-range"
        type="range"
        :name="name"
        :min="min"
        :max="max"
        :step="step"
        :value="model"
        :disabled="control.disabled.value || undefined"
        :aria-describedby="control.describedBy.value"
        :style="{ '--ae-range-pos': `${percent}%` }"
        @input="onInput"
      />
      <output v-if="showValue" class="ae-range__value" :for="inputId">
        {{ formattedValue }}
      </output>
    </div>
    <div class="ae-range__scale" aria-hidden="true">
      <span>{{ resolvedMinLabel }}</span>
      <span>{{ resolvedMaxLabel }}</span>
    </div>
  </div>
  <div v-else :class="['ae-range-row', attrs.class]" :style="rootStyle">
    <input
      v-bind="inputAttrs"
      :id="inputId"
      class="ae-range"
      type="range"
      :name="name"
      :min="min"
      :max="max"
      :step="step"
      :value="model"
      :disabled="control.disabled.value || undefined"
      :aria-describedby="control.describedBy.value"
      :style="{ '--ae-range-pos': `${percent}%` }"
      @input="onInput"
    />
    <output v-if="showValue" class="ae-range__value" :for="inputId">
      {{ formattedValue }}
    </output>
  </div>
</template>
