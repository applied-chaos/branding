<script setup lang="ts">
import {
  distributeOtpValue,
  handleOtpBackspace,
  sanitizeOtpInput,
  type AeOtpMode,
  type AeSize,
} from "@applied-entropy/core";
import { computed, nextTick, useAttrs, useTemplateRef } from "vue";
import { useFieldControl } from "./composables/useFieldContext.js";

export interface AeOtpInputProps {
  id?: string;
  length?: number;
  mode?: AeOtpMode;
  size?: AeSize;
  align?: "center" | "start";
  label?: string;
  digitLabel?: (index: number, total: number) => string;
  name?: string;
  disabled?: boolean;
  required?: boolean;
  invalid?: boolean;
  ariaDescribedby?: string;
}

const props = withDefaults(defineProps<AeOtpInputProps>(), {
  id: undefined,
  length: 6,
  mode: "numeric",
  size: "md",
  align: "center",
  label: "Verification code",
  digitLabel: (index: number, total: number) => `Digit ${index + 1} of ${total}`,
  name: undefined,
  disabled: undefined,
  required: undefined,
  invalid: undefined,
  ariaDescribedby: undefined,
});

const emit = defineEmits<{
  complete: [code: string];
}>();

const model = defineModel<string>({ default: "" });
const attrs = useAttrs();
const inputRefs = useTemplateRef<HTMLInputElement[]>("digits");

const control = useFieldControl({
  id: () => props.id,
  ariaDescribedby: () => props.ariaDescribedby ?? (attrs["aria-describedby"] as string | undefined),
  invalid: () => props.invalid,
  disabled: () => props.disabled,
  required: () => props.required,
});

const slotCount = computed(() => Math.max(1, Math.floor(props.length)));

const slots = computed(() => {
  const sanitized = sanitizeOtpInput(model.value ?? "", props.mode);
  return Array.from({ length: slotCount.value }, (_, i) => sanitized[i] ?? "");
});

const complete = computed(
  () => slots.value.length > 0 && slots.value.every((ch) => ch.length === 1),
);

const rootClasses = computed(() => [
  "ae-otp",
  props.size !== "md" ? `ae-otp--${props.size}` : undefined,
  props.align === "start" ? "ae-otp--start" : undefined,
]);

function focusSlot(index: number): void {
  nextTick(() => {
    inputRefs.value?.[index]?.focus();
  });
}

function applyDistribution(startIndex: number, raw: string): void {
  const result = distributeOtpValue(slots.value, slotCount.value, startIndex, raw, props.mode);
  model.value = result.code;
  focusSlot(result.nextFocusIndex);
  if (result.complete) {
    emit("complete", result.code);
  }
}

function onInput(index: number, event: Event): void {
  const input = event.target as HTMLInputElement;
  const sanitized = sanitizeOtpInput(input.value, props.mode);
  if (sanitized) {
    applyDistribution(index, sanitized);
  } else {
    const nextSlots = [...slots.value];
    nextSlots[index] = "";
    model.value = nextSlots.join("");
  }
}

function onKeydown(index: number, event: KeyboardEvent): void {
  if (control.disabled.value) {
    return;
  }
  if (event.key === "Backspace") {
    event.preventDefault();
    const result = handleOtpBackspace(slots.value, index);
    model.value = result.code;
    focusSlot(result.nextFocusIndex);
  } else if (event.key === "ArrowLeft" && index > 0) {
    event.preventDefault();
    focusSlot(index - 1);
  } else if (event.key === "ArrowRight" && index < slotCount.value - 1) {
    event.preventDefault();
    focusSlot(index + 1);
  } else if (event.key === "Home") {
    event.preventDefault();
    focusSlot(0);
  } else if (event.key === "End") {
    event.preventDefault();
    focusSlot(slotCount.value - 1);
  }
}

function onPaste(event: ClipboardEvent): void {
  if (control.disabled.value) {
    return;
  }
  event.preventDefault();
  const raw = event.clipboardData?.getData("text") ?? "";
  applyDistribution(0, raw);
}

function onFocus(event: FocusEvent): void {
  (event.target as HTMLInputElement).select();
}
</script>

<template>
  <div
    :class="rootClasses"
    role="group"
    :aria-labelledby="control.labelId.value"
    :aria-label="control.labelId.value ? undefined : label"
    :aria-describedby="control.describedBy.value"
    :data-complete="complete ? '' : undefined"
    :data-value="model"
  >
    <input
      v-for="(val, index) in slots"
      :id="index === 0 ? control.id.value : undefined"
      :key="index"
      ref="digits"
      class="ae-input ae-otp__digit"
      :value="val"
      :inputmode="mode === 'numeric' ? 'numeric' : 'text'"
      :pattern="mode === 'numeric' ? '[0-9]*' : '[A-Za-z0-9]*'"
      :maxlength="index === 0 ? slotCount : 1"
      :autocomplete="index === 0 ? 'one-time-code' : 'off'"
      placeholder=" "
      :disabled="control.disabled.value || undefined"
      :required="control.required.value || undefined"
      :aria-invalid="control.ariaInvalid.value"
      :aria-label="digitLabel(index, slotCount)"
      @input="onInput(index, $event)"
      @keydown="onKeydown(index, $event)"
      @paste="onPaste"
      @focus="onFocus"
    />
    <input v-if="name" type="hidden" :name="name" :value="model" />
  </div>
</template>
