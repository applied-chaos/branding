<script setup lang="ts">
import type { AeSize } from "@applied-entropy/core";
import { computed, onBeforeUnmount, useAttrs, watchEffect, type StyleValue } from "vue";
import AeIcon from "./AeIcon.vue";
import { useFieldControl } from "./composables/useFieldContext.js";

defineOptions({ inheritAttrs: false });

export interface AePasswordRevealProps {
  id?: string;
  size?: AeSize;
  showLabel?: string;
  hideLabel?: string;
  placeholder?: string;
  name?: string;
  autocomplete?: string;
  disabled?: boolean;
  readonly?: boolean;
  required?: boolean;
  invalid?: boolean;
  ariaDescribedby?: string;
}

const props = withDefaults(defineProps<AePasswordRevealProps>(), {
  id: undefined,
  size: "md",
  showLabel: "Show password",
  hideLabel: "Hide password",
  placeholder: undefined,
  name: undefined,
  autocomplete: "current-password",
  disabled: undefined,
  readonly: false,
  required: undefined,
  invalid: undefined,
  ariaDescribedby: undefined,
});

const model = defineModel<string>({ default: "" });
const visible = defineModel<boolean>("visible", { default: false });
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

const rootStyle = computed(() => attrs.style as StyleValue);

const inputAttrs = computed(() => {
  const { class: _class, style: _style, "aria-describedby": _desc, ...rest } = attrs;
  return rest;
});

const inputClasses = computed(() => [
  "ae-input",
  props.size !== "md" ? `ae-input--${props.size}` : undefined,
]);

function onInput(event: Event): void {
  model.value = (event.target as HTMLInputElement).value;
}

function toggleVisibility(): void {
  if (control.disabled.value) {
    return;
  }
  visible.value = !visible.value;
}
</script>

<template>
  <div :class="['ae-input-group', 'ae-password', attrs.class]" :style="rootStyle">
    <input
      v-bind="inputAttrs"
      :id="control.id.value"
      :class="inputClasses"
      :type="visible ? 'text' : 'password'"
      :name="name"
      :value="model"
      :placeholder="placeholder"
      :autocomplete="autocomplete"
      :disabled="control.disabled.value || undefined"
      :readonly="readonly || undefined"
      :required="control.required.value || undefined"
      :aria-invalid="control.ariaInvalid.value"
      :aria-describedby="control.describedBy.value"
      @input="onInput"
    />
    <button
      class="ae-input-group__action ae-reveal"
      type="button"
      :disabled="control.disabled.value || undefined"
      :aria-pressed="visible ? 'true' : 'false'"
      :aria-label="visible ? hideLabel : showLabel"
      @click="toggleVisibility"
    >
      <AeIcon name="eye" class="ae-reveal__show" />
      <AeIcon name="eye-off" class="ae-reveal__hide" />
    </button>
  </div>
</template>
