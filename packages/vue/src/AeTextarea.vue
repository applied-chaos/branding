<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, useAttrs, watch, watchEffect } from "vue";
import { useFieldControl } from "./composables/useFieldContext.js";

export interface AeTextareaProps {
  id?: string;
  mono?: boolean;
  autoGrow?: boolean;
  maxHeight?: number;
  rows?: number;
  valid?: boolean;
  invalid?: boolean;
  disabled?: boolean;
  readonly?: boolean;
  required?: boolean;
  placeholder?: string;
  name?: string;
  ariaDescribedby?: string;
}

const props = withDefaults(defineProps<AeTextareaProps>(), {
  id: undefined,
  mono: false,
  autoGrow: false,
  maxHeight: 320,
  rows: undefined,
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
const textareaRef = ref<HTMLTextAreaElement | null>(null);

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
  "ae-textarea",
  props.mono ? "ae-textarea--mono" : undefined,
  props.autoGrow ? "ae-textarea--auto" : undefined,
  props.valid && !control.invalid.value ? "ae-input--valid" : undefined,
]);

function syncHeight(): void {
  const el = textareaRef.value;
  if (!el || !props.autoGrow) {
    return;
  }
  const style = getComputedStyle(el);
  const borderHeight =
    (Number.parseFloat(style.borderTopWidth) || 0) +
    (Number.parseFloat(style.borderBottomWidth) || 0);
  const minHeight = Number.parseFloat(style.minHeight) || 76;
  el.style.height = "auto";
  const measured = el.scrollHeight + borderHeight;
  const nextHeight = Math.min(props.maxHeight, Math.max(minHeight, measured));
  el.style.height = `${nextHeight}px`;
  el.style.overflowY = measured > props.maxHeight ? "auto" : "hidden";
}

onMounted(() => {
  syncHeight();
});

watch(
  [model, () => props.autoGrow, () => props.maxHeight],
  () => {
    if (!props.autoGrow && textareaRef.value) {
      textareaRef.value.style.removeProperty("height");
      textareaRef.value.style.removeProperty("overflow-y");
      return;
    }
    syncHeight();
  },
  { flush: "post" },
);

function onInput(event: Event): void {
  model.value = (event.target as HTMLTextAreaElement).value;
}
</script>

<template>
  <textarea
    :id="control.id.value"
    ref="textareaRef"
    :class="classes"
    :name="name"
    :rows="rows"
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
