<script setup lang="ts">
import { formatCharacterCount } from "@applied-entropy/core";
import { computed, provide, ref, useId, useSlots } from "vue";
import AeIcon from "./AeIcon.vue";
import { AE_FIELD_KEY } from "./composables/useFieldContext.js";

export interface AeFieldProps {
  label?: string;
  for?: string;
  labelTag?: "label" | "span" | "h3" | "h4";
  labelHidden?: boolean;
  hint?: string;
  error?: string;
  validMessage?: string;
  required?: boolean;
  optional?: boolean;
  optionalLabel?: string;
  disabled?: boolean;
  invalid?: boolean;
  wide?: boolean;
  inline?: boolean;
  counter?: boolean;
  maxCount?: number;
  count?: number;
  errorIcon?: boolean;
  validIcon?: boolean;
}

const props = withDefaults(defineProps<AeFieldProps>(), {
  label: undefined,
  for: undefined,
  labelTag: "label",
  labelHidden: false,
  hint: undefined,
  error: undefined,
  validMessage: undefined,
  required: false,
  optional: false,
  optionalLabel: "Optional",
  disabled: false,
  invalid: false,
  wide: false,
  inline: false,
  counter: false,
  maxCount: undefined,
  count: undefined,
  errorIcon: true,
  validIcon: true,
});

const slots = useSlots();
const generatedId = useId();
const registeredControlId = ref<string | undefined>(undefined);
const reportedValue = ref<string | undefined>(undefined);

const controlId = computed(
  () => props.for ?? registeredControlId.value ?? `ae-field-${generatedId}`,
);
const labelId = computed(() => `${controlId.value}-label`);
const hintId = computed(() => `${controlId.value}-help`);
const errorId = computed(() => `${controlId.value}-error`);
const validId = computed(() => `${controlId.value}-valid`);
const counterId = computed(() => `${controlId.value}-counter`);

const hasLabel = computed(() => Boolean(props.label) || Boolean(slots.label));
const hasHeaderAction = computed(() => Boolean(slots["header-action"]));
const hasHint = computed(() => Boolean(props.hint) || Boolean(slots.hint));
const hasError = computed(() => Boolean(props.error) || Boolean(slots.error));
const hasValid = computed(() => Boolean(props.validMessage) || Boolean(slots.valid));
const showCounter = computed(() => props.counter || props.maxCount !== undefined);

const counterState = computed(() => {
  const docLang = typeof document !== "undefined" ? document.documentElement.lang : undefined;
  const raw =
    props.count !== undefined
      ? "a".repeat(Math.max(0, Math.floor(props.count)))
      : (reportedValue.value ?? "");
  return formatCharacterCount(raw, props.maxCount, docLang);
});

const isInvalid = computed(
  () => props.invalid || hasError.value || (showCounter.value && counterState.value.over),
);

const describedBy = computed<string | undefined>(() => {
  const ids: string[] = [];
  if (hasError.value) {
    ids.push(errorId.value);
  }
  if (hasValid.value) {
    ids.push(validId.value);
  }
  if (hasHint.value) {
    ids.push(hintId.value);
  }
  return ids.length > 0 ? ids.join(" ") : undefined;
});

const classes = computed(() => [
  "ae-field",
  props.wide ? "ae-field--wide" : undefined,
  props.inline ? "ae-field--inline" : undefined,
]);

const labelClasses = computed(() => [
  "ae-label",
  props.labelHidden ? "ae-visually-hidden" : undefined,
]);

provide(AE_FIELD_KEY, {
  id: controlId,
  labelId,
  describedBy,
  invalid: isInvalid,
  disabled: computed(() => props.disabled),
  required: computed(() => props.required),
  registerControlId(id: string | undefined) {
    registeredControlId.value = id;
  },
  reportValue(value: string | undefined) {
    reportedValue.value = value;
  },
});
</script>

<template>
  <div :class="classes">
    <div v-if="hasLabel && hasHeaderAction" class="ae-field__head">
      <component
        :is="labelTag"
        :id="labelId"
        :for="labelTag === 'label' ? controlId : undefined"
        :class="labelClasses"
      >
        <slot name="label">{{ label }}</slot>
        <span v-if="required && !optional" class="ae-label__req" aria-hidden="true">*</span>
        <span v-if="optional" class="ae-label__opt">{{ optionalLabel }}</span>
      </component>
      <slot name="header-action" />
    </div>
    <component
      :is="labelTag"
      v-else-if="hasLabel"
      :id="labelId"
      :for="labelTag === 'label' ? controlId : undefined"
      :class="labelClasses"
    >
      <slot name="label">{{ label }}</slot>
      <span v-if="required && !optional" class="ae-label__req" aria-hidden="true">*</span>
      <span v-if="optional" class="ae-label__opt">{{ optionalLabel }}</span>
    </component>

    <slot />

    <p v-if="hasError" :id="errorId" class="ae-error" role="alert">
      <AeIcon v-if="errorIcon" name="alert-circle" />
      <slot name="error">{{ error }}</slot>
    </p>

    <p v-if="hasValid" :id="validId" class="ae-valid">
      <AeIcon v-if="validIcon" name="circle-check" />
      <slot name="valid">{{ validMessage }}</slot>
    </p>

    <div v-if="showCounter" class="ae-field__foot">
      <p v-if="hasHint" :id="hintId" class="ae-help">
        <slot name="hint">{{ hint }}</slot>
      </p>
      <span
        :id="counterId"
        class="ae-field__counter"
        :data-over="counterState.over ? '' : undefined"
        aria-live="polite"
      >
        {{ counterState.label }}
      </span>
    </div>
    <p v-else-if="hasHint" :id="hintId" class="ae-help">
      <slot name="hint">{{ hint }}</slot>
    </p>
  </div>
</template>
