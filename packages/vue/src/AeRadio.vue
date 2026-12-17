<script setup lang="ts">
import { computed, useAttrs, useSlots, type StyleValue } from "vue";
import { useFieldControl } from "./composables/useFieldContext.js";

defineOptions({ inheritAttrs: false });

export interface AeRadioProps {
  id?: string;
  label?: string;
  description?: string;
  value: string | number;
  name?: string;
  disabled?: boolean;
  invalid?: boolean;
  required?: boolean;
  ariaDescribedby?: string;
}

const props = withDefaults(defineProps<AeRadioProps>(), {
  id: undefined,
  label: undefined,
  description: undefined,
  name: undefined,
  disabled: undefined,
  invalid: undefined,
  required: undefined,
  ariaDescribedby: undefined,
});

const model = defineModel<string | number | undefined>({ default: undefined });
const attrs = useAttrs();
const slots = useSlots();

const control = useFieldControl({
  ariaDescribedby: () => props.ariaDescribedby ?? (attrs["aria-describedby"] as string | undefined),
  invalid: () => props.invalid,
  disabled: () => props.disabled,
  required: () => props.required,
});

const rootStyle = computed(() => attrs.style as StyleValue);

const inputAttrs = computed(() => {
  const { class: _class, style: _style, "aria-describedby": _desc, ...rest } = attrs;
  return rest;
});

const isChecked = computed(() => model.value === props.value);
const hasDescription = computed(() => Boolean(props.description) || Boolean(slots.description));

function onChange(): void {
  model.value = props.value;
}
</script>

<template>
  <label :class="['ae-radio', attrs.class]" :style="rootStyle">
    <input
      v-bind="inputAttrs"
      :id="id"
      type="radio"
      :name="name"
      :value="value"
      :checked="isChecked"
      :disabled="control.disabled.value || undefined"
      :required="control.required.value || undefined"
      :aria-invalid="control.ariaInvalid.value"
      :aria-describedby="control.describedBy.value"
      @change="onChange"
    />
    <span v-if="hasDescription" class="ae-radio__text">
      <slot>{{ label }}</slot>
      <span class="ae-help">
        <slot name="description">{{ description }}</slot>
      </span>
    </span>
    <template v-else>
      <slot>{{ label }}</slot>
    </template>
  </label>
</template>
