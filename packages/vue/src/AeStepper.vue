<script setup lang="ts">
import {
  clampStepperValue,
  getStepperKeyValue,
  stepValue,
  type AeSize,
} from "@applied-entropy/core";
import { computed, useAttrs } from "vue";
import AeIcon from "./AeIcon.vue";
import { useFieldControl } from "./composables/useFieldContext.js";

export interface AeStepperProps {
  id?: string;
  min?: number;
  max?: number;
  step?: number;
  size?: AeSize;
  label?: string;
  decreaseLabel?: string;
  increaseLabel?: string;
  name?: string;
  disabled?: boolean;
  required?: boolean;
  invalid?: boolean;
  ariaDescribedby?: string;
}

const props = withDefaults(defineProps<AeStepperProps>(), {
  id: undefined,
  min: undefined,
  max: undefined,
  step: 1,
  size: "md",
  label: undefined,
  decreaseLabel: "Decrease",
  increaseLabel: "Increase",
  name: undefined,
  disabled: undefined,
  required: undefined,
  invalid: undefined,
  ariaDescribedby: undefined,
});

const model = defineModel<number>({ default: 0 });
const attrs = useAttrs();

const control = useFieldControl({
  id: () => props.id,
  ariaDescribedby: () => props.ariaDescribedby ?? (attrs["aria-describedby"] as string | undefined),
  invalid: () => props.invalid,
  disabled: () => props.disabled,
  required: () => props.required,
});

const bounds = computed(() => ({
  min: props.min,
  max: props.max,
  step: props.step,
}));

const atMin = computed(
  () => control.disabled.value || (props.min !== undefined && model.value <= props.min),
);
const atMax = computed(
  () => control.disabled.value || (props.max !== undefined && model.value >= props.max),
);

const rootClasses = computed(() => [
  "ae-stepper",
  props.size !== "md" ? `ae-stepper--${props.size}` : undefined,
]);

function bump(direction: 1 | -1): void {
  if (control.disabled.value) {
    return;
  }
  model.value = stepValue(model.value, direction, bounds.value);
}

function onInput(event: Event): void {
  const n = (event.target as HTMLInputElement).valueAsNumber;
  if (!Number.isNaN(n)) {
    model.value = n;
  }
}

function onChange(event: Event): void {
  const input = event.target as HTMLInputElement;
  const n = input.valueAsNumber;
  const clamped = clampStepperValue(Number.isNaN(n) ? (props.min ?? 0) : n, bounds.value);
  model.value = clamped;
  input.value = String(clamped);
}

function onKeydown(event: KeyboardEvent): void {
  if (control.disabled.value) {
    return;
  }
  const next = getStepperKeyValue(model.value, event.key, bounds.value);
  if (next !== null) {
    event.preventDefault();
    model.value = next;
  }
}
</script>

<template>
  <div data-ae-vue :class="rootClasses">
    <button type="button" :disabled="atMin" :aria-label="decreaseLabel" @click="bump(-1)">
      <AeIcon name="minus" />
    </button>
    <input
      :id="control.id.value"
      type="number"
      :name="name"
      :min="min"
      :max="max"
      :step="step"
      :value="model"
      :disabled="control.disabled.value || undefined"
      :required="control.required.value || undefined"
      :aria-label="control.field ? undefined : label"
      :aria-invalid="control.ariaInvalid.value"
      :aria-describedby="control.describedBy.value"
      @input="onInput"
      @change="onChange"
      @keydown="onKeydown"
    />
    <button type="button" :disabled="atMax" :aria-label="increaseLabel" @click="bump(1)">
      <AeIcon name="plus" />
    </button>
  </div>
</template>
