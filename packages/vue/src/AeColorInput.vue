<script setup lang="ts">
import { isValidHexColor, normalizeHexColor, type AeSize } from "@applied-entropy/core";
import { computed, ref, useAttrs, watch } from "vue";
import { useFieldControl } from "./composables/useFieldContext.js";

export interface AeColorInputProps {
  id?: string;
  size?: AeSize;
  swatchLabel?: string;
  placeholder?: string;
  name?: string;
  disabled?: boolean;
  readonly?: boolean;
  required?: boolean;
  invalid?: boolean;
  ariaDescribedby?: string;
}

const props = withDefaults(defineProps<AeColorInputProps>(), {
  id: undefined,
  size: "md",
  swatchLabel: "Pick a colour",
  placeholder: "#06B6D4",
  name: undefined,
  disabled: undefined,
  readonly: false,
  required: undefined,
  invalid: undefined,
  ariaDescribedby: undefined,
});

const model = defineModel<string>({ default: "#06B6D4" });
const attrs = useAttrs();

const control = useFieldControl({
  id: () => props.id,
  ariaDescribedby: () => props.ariaDescribedby ?? (attrs["aria-describedby"] as string | undefined),
  invalid: () => props.invalid,
  disabled: () => props.disabled,
  required: () => props.required,
});

const textValue = ref(model.value ?? "");
const lastValidSwatch = ref(normalizeHexColor(model.value ?? "")?.toLowerCase() ?? "#06b6d4");

watch(model, (next) => {
  textValue.value = next ?? "";
  const normalized = normalizeHexColor(next ?? "");
  if (normalized) {
    lastValidSwatch.value = normalized.toLowerCase();
  }
});

const hexInvalid = computed(() => {
  const trimmed = textValue.value.trim();
  return trimmed !== "" && !isValidHexColor(trimmed);
});

const ariaInvalid = computed<"true" | undefined>(() =>
  control.invalid.value || hexInvalid.value ? "true" : undefined,
);

const rootClasses = computed(() => [
  "ae-input-group",
  "ae-color-input",
  props.size !== "md" ? `ae-color-input--${props.size}` : undefined,
]);

const inputClasses = computed(() => [
  "ae-input",
  "ae-input--mono",
  props.size !== "md" ? `ae-input--${props.size}` : undefined,
]);

function onSwatchInput(event: Event): void {
  const raw = (event.target as HTMLInputElement).value;
  const normalized = normalizeHexColor(raw) ?? raw.toUpperCase();
  lastValidSwatch.value = normalized.toLowerCase();
  textValue.value = normalized;
  model.value = normalized;
}

function onTextInput(event: Event): void {
  const raw = (event.target as HTMLInputElement).value;
  textValue.value = raw;
  const normalized = normalizeHexColor(raw);
  if (normalized) {
    lastValidSwatch.value = normalized.toLowerCase();
    model.value = normalized;
  } else if (raw.trim() === "") {
    model.value = "";
  }
}

function onTextChange(): void {
  const normalized = normalizeHexColor(textValue.value);
  if (normalized) {
    textValue.value = normalized;
    lastValidSwatch.value = normalized.toLowerCase();
    model.value = normalized;
  }
}
</script>

<template>
  <div data-ae-vue :class="rootClasses">
    <input
      class="ae-color-input__swatch"
      type="color"
      :value="lastValidSwatch"
      :aria-label="swatchLabel"
      :disabled="control.disabled.value || readonly || undefined"
      @input="onSwatchInput"
    />
    <input
      :id="control.id.value"
      :class="inputClasses"
      type="text"
      :name="name"
      :value="textValue"
      :placeholder="placeholder"
      maxlength="7"
      spellcheck="false"
      autocomplete="off"
      :disabled="control.disabled.value || undefined"
      :readonly="readonly || undefined"
      :required="control.required.value || undefined"
      :aria-invalid="ariaInvalid"
      :aria-describedby="control.describedBy.value"
      @input="onTextInput"
      @change="onTextChange"
    />
  </div>
</template>
