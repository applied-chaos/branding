<script setup lang="ts">
import { computed, useAttrs, useSlots, type StyleValue } from "vue";
import { useFieldControl } from "./composables/useFieldContext.js";

defineOptions({ inheritAttrs: false });

export type AeCheckboxModel = boolean | readonly (string | number)[];

export interface AeCheckboxProps {
  id?: string;
  label?: string;
  description?: string;
  value?: string | number;
  name?: string;
  indeterminate?: boolean;
  disabled?: boolean;
  invalid?: boolean;
  required?: boolean;
  ariaDescribedby?: string;
}

const props = withDefaults(defineProps<AeCheckboxProps>(), {
  id: undefined,
  label: undefined,
  description: undefined,
  value: undefined,
  name: undefined,
  indeterminate: false,
  disabled: undefined,
  invalid: undefined,
  required: undefined,
  ariaDescribedby: undefined,
});

const model = defineModel<AeCheckboxModel>({ default: false });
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

const isChecked = computed(() => {
  if (Array.isArray(model.value)) {
    return props.value !== undefined && model.value.includes(props.value);
  }
  return Boolean(model.value);
});

const hasDescription = computed(() => Boolean(props.description) || Boolean(slots.description));

function onChange(event: Event): void {
  const checked = (event.target as HTMLInputElement).checked;
  if (Array.isArray(model.value) && props.value !== undefined) {
    if (checked) {
      model.value = model.value.includes(props.value) ? model.value : [...model.value, props.value];
    } else {
      model.value = model.value.filter((item) => item !== props.value);
    }
    return;
  }
  model.value = checked;
}
</script>

<template>
  <label :class="['ae-check', attrs.class]" :style="rootStyle">
    <input
      v-bind="inputAttrs"
      :id="id"
      type="checkbox"
      :name="name"
      :value="value"
      :checked="isChecked"
      :indeterminate.prop="indeterminate"
      :disabled="control.disabled.value || undefined"
      :required="control.required.value || undefined"
      :aria-invalid="control.ariaInvalid.value"
      :aria-describedby="control.describedBy.value"
      @change="onChange"
    />
    <span v-if="hasDescription" class="ae-check__text">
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
