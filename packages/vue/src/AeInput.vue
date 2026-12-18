<script setup lang="ts">
import type { AeSize } from "@applied-entropy/core";
import { computed, onBeforeUnmount, useAttrs, watchEffect } from "vue";
import { useFieldControl } from "./composables/useFieldContext.js";

export interface AeInputProps {
  id?: string;
  type?: string;
  size?: AeSize;
  mono?: boolean;
  autoWidth?: boolean;
  valid?: boolean;
  invalid?: boolean;
  disabled?: boolean;
  readonly?: boolean;
  required?: boolean;
  placeholder?: string;
  name?: string;
  ariaDescribedby?: string;
}

const props = withDefaults(defineProps<AeInputProps>(), {
  id: undefined,
  type: "text",
  size: "md",
  mono: false,
  autoWidth: false,
  valid: false,
  invalid: undefined,
  disabled: undefined,
  readonly: false,
  required: undefined,
  placeholder: undefined,
  name: undefined,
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

watchEffect(() => {
  control.field?.reportValue(model.value ?? "");
});

onBeforeUnmount(() => {
  control.field?.reportValue(undefined);
});

const classes = computed(() => [
  "ae-input",
  props.size !== "md" ? `ae-input--${props.size}` : undefined,
  props.mono ? "ae-input--mono" : undefined,
  props.autoWidth ? "ae-input--auto" : undefined,
  props.valid && !control.invalid.value ? "ae-input--valid" : undefined,
]);

function onInput(event: Event): void {
  model.value = (event.target as HTMLInputElement).value;
}
</script>

<template>
  <input
    :id="control.id.value"
    :class="classes"
    :type="type"
    :name="name"
    :value="model"
    :placeholder="placeholder"
    :disabled="control.disabled.value || undefined"
    :readonly="readonly || undefined"
    :required="control.required.value || undefined"
    :aria-invalid="control.ariaInvalid.value"
    :aria-describedby="control.describedBy.value"
    @input="onInput"
  />
</template>
