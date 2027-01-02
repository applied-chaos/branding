<script setup lang="ts">
import type { AeSize } from "@applied-entropy/core";
import { computed, onBeforeUnmount, ref, useAttrs, watchEffect, type StyleValue } from "vue";
import AeIcon from "./AeIcon.vue";
import { useFieldControl } from "./composables/useFieldContext.js";

defineOptions({ inheritAttrs: false });

export interface AeSearchProps {
  id?: string;
  size?: AeSize;
  mono?: boolean;
  autoWidth?: boolean;
  shortcut?: string;
  clearable?: boolean;
  clearLabel?: string;
  placeholder?: string;
  name?: string;
  disabled?: boolean;
  readonly?: boolean;
  required?: boolean;
  invalid?: boolean;
  ariaDescribedby?: string;
}

const props = withDefaults(defineProps<AeSearchProps>(), {
  id: undefined,
  size: "md",
  mono: false,
  autoWidth: false,
  shortcut: undefined,
  clearable: true,
  clearLabel: "Clear search",
  placeholder: undefined,
  name: undefined,
  disabled: undefined,
  readonly: false,
  required: undefined,
  invalid: undefined,
  ariaDescribedby: undefined,
});

const emit = defineEmits<{
  clear: [];
}>();

const model = defineModel<string>({ default: "" });
const attrs = useAttrs();
const inputRef = ref<HTMLInputElement | null>(null);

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

const rootStyle = computed(() => attrs.style as StyleValue);

const inputAttrs = computed(() => {
  const { class: _class, style: _style, "aria-describedby": _desc, ...rest } = attrs;
  return rest;
});

const inputClasses = computed(() => [
  "ae-input",
  props.size !== "md" ? `ae-input--${props.size}` : undefined,
  props.mono ? "ae-input--mono" : undefined,
]);

const showClear = computed(
  () => props.clearable && model.value.length > 0 && !control.disabled.value && !props.readonly,
);

function onInput(event: Event): void {
  model.value = (event.target as HTMLInputElement).value;
}

function handleClear(): void {
  model.value = "";
  emit("clear");
  inputRef.value?.focus();
}

defineExpose({ focus: () => inputRef.value?.focus() });
</script>

<template>
  <div
    :class="[
      'ae-input-group',
      'ae-search',
      autoWidth ? 'ae-input-group--auto' : undefined,
      attrs.class,
    ]"
    :style="rootStyle"
  >
    <AeIcon name="search" class="ae-input-group__icon" />
    <input
      :id="control.id.value"
      ref="inputRef"
      v-bind="inputAttrs"
      :class="inputClasses"
      type="search"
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
    <button
      v-if="showClear"
      class="ae-input-group__action ae-search__clear"
      type="button"
      :aria-label="clearLabel"
      @click="handleClear"
    >
      <AeIcon name="x" />
    </button>
    <kbd v-if="shortcut" class="ae-search__kbd">{{ shortcut }}</kbd>
  </div>
</template>
