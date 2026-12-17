<script setup lang="ts">
import type { AeSize } from "@applied-entropy/core";
import { computed, useAttrs, useTemplateRef } from "vue";
import { useFieldControl } from "./composables/useFieldContext.js";

export interface AeFileInputProps {
  id?: string;
  size?: AeSize;
  accept?: string;
  multiple?: boolean;
  name?: string;
  disabled?: boolean;
  required?: boolean;
  invalid?: boolean;
  ariaDescribedby?: string;
}

const props = withDefaults(defineProps<AeFileInputProps>(), {
  id: undefined,
  size: "md",
  accept: undefined,
  multiple: false,
  name: undefined,
  disabled: undefined,
  required: undefined,
  invalid: undefined,
  ariaDescribedby: undefined,
});

const emit = defineEmits<{
  change: [files: File[]];
}>();

const model = defineModel<File[]>({ default: () => [] });
const attrs = useAttrs();
const inputRef = useTemplateRef<HTMLInputElement>("inputEl");

const control = useFieldControl({
  id: () => props.id,
  ariaDescribedby: () => props.ariaDescribedby ?? (attrs["aria-describedby"] as string | undefined),
  invalid: () => props.invalid,
  disabled: () => props.disabled,
  required: () => props.required,
});

const classes = computed(() => [
  "ae-input",
  "ae-file-input",
  props.size !== "md" ? `ae-input--${props.size}` : undefined,
]);

function onChange(event: Event): void {
  const files = (event.target as HTMLInputElement).files;
  const list = files ? [...files] : [];
  model.value = list;
  emit("change", list);
}

function clear(): void {
  if (inputRef.value) {
    inputRef.value.value = "";
  }
  model.value = [];
  emit("change", []);
}

defineExpose({
  clear,
  inputRef,
});
</script>

<template>
  <input
    :id="control.id.value"
    ref="inputEl"
    :class="classes"
    type="file"
    :name="name"
    :accept="accept"
    :multiple="multiple || undefined"
    :disabled="control.disabled.value || undefined"
    :required="control.required.value || undefined"
    :aria-invalid="control.ariaInvalid.value"
    :aria-describedby="control.describedBy.value"
    @change="onChange"
  />
</template>
