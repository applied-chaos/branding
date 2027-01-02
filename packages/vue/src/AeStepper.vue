<script setup lang="ts" generic="M extends number | null = number">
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
  /** Lets the field be blank, with a null value. */
  allowEmpty?: boolean;
  /** Moves a typed value into range. Turn it off to keep it and show an error instead. */
  clamp?: boolean;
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
  allowEmpty: false,
  clamp: true,
  name: undefined,
  disabled: undefined,
  required: undefined,
  invalid: undefined,
  ariaDescribedby: undefined,
});

const model = defineModel<M>({ default: 0 as never });
const current = computed(() => model.value as number | null);
const setModel = (value: number | null) => (model.value = value as M);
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
  () =>
    control.disabled.value ||
    current.value === null ||
    (props.min !== undefined && current.value <= props.min),
);
const atMax = computed(
  () =>
    control.disabled.value ||
    (current.value !== null && props.max !== undefined && current.value >= props.max),
);

const wholeNumbers = computed(
  () => props.min !== undefined && props.min >= 0 && Number.isInteger(props.step),
);

const rootClasses = computed(() => [
  "ae-stepper",
  props.size !== "md" ? `ae-stepper--${props.size}` : undefined,
]);

function bump(direction: 1 | -1): void {
  if (control.disabled.value) {
    return;
  }
  setModel(stepValue(current.value ?? 0, direction, bounds.value));
}

function onInput(event: Event): void {
  const n = (event.target as HTMLInputElement).valueAsNumber;
  if (!Number.isNaN(n)) {
    setModel(n);
  } else if (props.allowEmpty) {
    setModel(null);
  }
}

function onChange(event: Event): void {
  const input = event.target as HTMLInputElement;
  const n = input.valueAsNumber;
  if (Number.isNaN(n) && props.allowEmpty) {
    setModel(null);
    return;
  }
  if (!props.clamp && !Number.isNaN(n)) {
    return;
  }
  const clamped = clampStepperValue(Number.isNaN(n) ? (props.min ?? 0) : n, bounds.value);
  setModel(clamped);
  input.value = String(clamped);
}

function onKeydown(event: KeyboardEvent): void {
  if (control.disabled.value) {
    return;
  }
  const next = getStepperKeyValue(current.value ?? 0, event.key, bounds.value);
  if (next !== null) {
    event.preventDefault();
    setModel(next);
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
      :inputmode="wholeNumbers ? 'numeric' : undefined"
      :name="name"
      :min="min"
      :max="max"
      :step="step"
      :value="current ?? ''"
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
