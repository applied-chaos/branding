<script setup lang="ts">
import { computed, useAttrs, useSlots, type StyleValue } from "vue";
import { useFieldControl } from "./composables/useFieldContext.js";

defineOptions({ inheritAttrs: false });

export interface AeSwitchProps {
  id?: string;
  label?: string;
  description?: string;
  spread?: boolean;
  name?: string;
  value?: string;
  disabled?: boolean;
  required?: boolean;
  ariaDescribedby?: string;
}

const props = withDefaults(defineProps<AeSwitchProps>(), {
  id: undefined,
  label: undefined,
  description: undefined,
  spread: false,
  name: undefined,
  value: undefined,
  disabled: undefined,
  required: undefined,
  ariaDescribedby: undefined,
});

const model = defineModel<boolean>({ default: false });
const attrs = useAttrs();
const slots = useSlots();

const control = useFieldControl({
  ariaDescribedby: () => props.ariaDescribedby ?? (attrs["aria-describedby"] as string | undefined),
  disabled: () => props.disabled,
  required: () => props.required,
});

const rootStyle = computed(() => attrs.style as StyleValue);

const inputAttrs = computed(() => {
  const { class: _class, style: _style, "aria-describedby": _desc, ...rest } = attrs;
  return rest;
});

const hasDescription = computed(() => Boolean(props.description) || Boolean(slots.description));
const useTextWrapper = computed(() => props.spread || hasDescription.value);

function onChange(event: Event): void {
  model.value = (event.target as HTMLInputElement).checked;
}
</script>

<template>
  <label
    :class="['ae-switch', spread ? 'ae-switch--spread' : undefined, attrs.class]"
    :style="rootStyle"
  >
    <input
      v-bind="inputAttrs"
      :id="id"
      type="checkbox"
      role="switch"
      :name="name"
      :value="value"
      :checked="model"
      :disabled="control.disabled.value || undefined"
      :required="control.required.value || undefined"
      :aria-describedby="control.describedBy.value"
      @change="onChange"
    />
    <span v-if="useTextWrapper" class="ae-switch__text">
      <slot>{{ label }}</slot>
      <span v-if="hasDescription" class="ae-help">
        <slot name="description">{{ description }}</slot>
      </span>
    </span>
    <template v-else>
      <slot>{{ label }}</slot>
    </template>
  </label>
</template>
