<script setup lang="ts">
import type { AeSize } from "@applied-entropy/core";
import { computed, useAttrs } from "vue";
import { useFieldControl } from "./composables/useFieldContext.js";

export interface AeSelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface AeSelectProps {
  id?: string;
  size?: AeSize;
  autoWidth?: boolean;
  valid?: boolean;
  invalid?: boolean;
  disabled?: boolean;
  required?: boolean;
  name?: string;
  placeholder?: string;
  options?: readonly AeSelectOption[];
  ariaDescribedby?: string;
}

const props = withDefaults(defineProps<AeSelectProps>(), {
  id: undefined,
  size: "md",
  autoWidth: false,
  valid: false,
  invalid: undefined,
  disabled: undefined,
  required: undefined,
  name: undefined,
  placeholder: undefined,
  options: undefined,
  ariaDescribedby: undefined,
});

const model = defineModel<string>({ default: "" });
const attrs = useAttrs();

const control = useFieldControl({
  id: () => props.id,
  ariaDescribedby: () => props.ariaDescribedby ?? (attrs["aria-describedby"] as string | undefined),
  invalid: () => props.invalid,
  disabled: () => props.disabled,
  required: () => props.required,
});

const classes = computed(() => [
  "ae-select",
  props.size !== "md" ? `ae-select--${props.size}` : undefined,
  props.autoWidth ? "ae-select--auto" : undefined,
  props.valid && !control.invalid.value ? "ae-input--valid" : undefined,
]);

function onChange(event: Event): void {
  model.value = (event.target as HTMLSelectElement).value;
}
</script>

<template>
  <select
    :id="control.id.value"
    :class="classes"
    :name="name"
    :value="model"
    :disabled="control.disabled.value || undefined"
    :required="control.required.value || undefined"
    :aria-invalid="control.ariaInvalid.value"
    :aria-describedby="control.describedBy.value"
    @change="onChange"
  >
    <option v-if="placeholder !== undefined" value="" disabled>{{ placeholder }}</option>
    <slot>
      <option
        v-for="opt in options"
        :key="opt.value"
        :value="opt.value"
        :disabled="opt.disabled || undefined"
      >
        {{ opt.label }}
      </option>
    </slot>
  </select>
</template>
