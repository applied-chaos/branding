<script setup lang="ts">
import { computed, useAttrs, useSlots, type StyleValue } from "vue";
import { useFieldControl } from "./composables/useFieldContext.js";

defineOptions({ inheritAttrs: false });

export type AeChoiceCardModel =
  string | number | boolean | readonly (string | number)[] | undefined;

export interface AeChoiceCardProps {
  id?: string;
  type?: "radio" | "checkbox";
  value?: string | number;
  name?: string;
  title?: string;
  description?: string;
  meta?: string;
  disabled?: boolean;
  invalid?: boolean;
  required?: boolean;
  ariaDescribedby?: string;
}

const props = withDefaults(defineProps<AeChoiceCardProps>(), {
  id: undefined,
  type: "radio",
  value: undefined,
  name: undefined,
  title: undefined,
  description: undefined,
  meta: undefined,
  disabled: undefined,
  invalid: undefined,
  required: undefined,
  ariaDescribedby: undefined,
});

const model = defineModel<AeChoiceCardModel>({ default: undefined });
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
  if (props.type === "radio") {
    return model.value === props.value;
  }
  if (Array.isArray(model.value)) {
    return props.value !== undefined && model.value.includes(props.value);
  }
  return Boolean(model.value);
});

const hasTitle = computed(() => Boolean(props.title) || Boolean(slots.title));
const hasDescription = computed(() => Boolean(props.description) || Boolean(slots.description));
const hasMeta = computed(() => Boolean(props.meta) || Boolean(slots.meta));

function onChange(event: Event): void {
  const checked = (event.target as HTMLInputElement).checked;
  if (props.type === "radio") {
    model.value = props.value;
    return;
  }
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
  <label :class="['ae-choice-card', attrs.class]" :style="rootStyle">
    <input
      v-bind="inputAttrs"
      :id="id"
      :type="type"
      :name="name"
      :value="value"
      :checked="isChecked"
      :disabled="control.disabled.value || undefined"
      :required="control.required.value || undefined"
      :aria-invalid="control.ariaInvalid.value"
      :aria-describedby="control.describedBy.value"
      @change="onChange"
    />
    <span v-if="hasTitle" class="ae-choice-card__title">
      <slot name="title">{{ title }}</slot>
    </span>
    <span v-if="hasDescription" class="ae-choice-card__desc">
      <slot name="description">{{ description }}</slot>
    </span>
    <span v-if="hasMeta" class="ae-choice-card__meta">
      <slot name="meta">{{ meta }}</slot>
    </span>
    <div v-if="slots.body" class="ae-choice-card__body">
      <slot name="body" />
    </div>
    <slot />
  </label>
</template>
