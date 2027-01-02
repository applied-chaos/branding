<script setup lang="ts">
import type { AeIconName } from "@applied-entropy/core";
import { computed, useAttrs, useId } from "vue";
import AeIcon from "./AeIcon.vue";
import { useFieldControl } from "./composables/useFieldContext.js";

export interface AeSegmentedOption {
  value: string;
  label: string;
  icon?: AeIconName;
  disabled?: boolean;
}

export interface AeSegmentedProps {
  options: readonly AeSegmentedOption[];
  name?: string;
  label?: string;
  block?: boolean;
  disabled?: boolean;
  ariaDescribedby?: string;
}

const props = withDefaults(defineProps<AeSegmentedProps>(), {
  name: undefined,
  label: undefined,
  block: false,
  disabled: undefined,
  ariaDescribedby: undefined,
});

const model = defineModel<string>({ default: "" });
const attrs = useAttrs();
const generatedName = useId();

const control = useFieldControl({
  ariaDescribedby: () => props.ariaDescribedby ?? (attrs["aria-describedby"] as string | undefined),
  disabled: () => props.disabled,
});

const radioName = computed(() => props.name ?? `ae-segmented-${generatedName}`);
const labelledBy = computed(() =>
  props.label
    ? undefined
    : ((attrs["aria-labelledby"] as string | undefined) ?? control.labelId.value),
);

const classes = computed(() => ["ae-segmented", props.block ? "ae-segmented--block" : undefined]);

function onSelect(value: string): void {
  model.value = value;
}
</script>

<template>
  <div
    :class="classes"
    role="radiogroup"
    :aria-label="label"
    :aria-labelledby="labelledBy"
    :aria-describedby="control.describedBy.value"
  >
    <label v-for="option in options" :key="option.value">
      <input
        type="radio"
        :name="radioName"
        :value="option.value"
        :checked="model === option.value"
        :disabled="control.disabled.value || option.disabled || undefined"
        @change="onSelect(option.value)"
      />
      <AeIcon v-if="option.icon" :name="option.icon" size="sm" />
      <slot name="option" :option="option">{{ option.label }}</slot>
    </label>
  </div>
</template>
