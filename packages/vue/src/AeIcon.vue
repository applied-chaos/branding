<script setup lang="ts">
import type { AeIconName, AeSize } from "@applied-entropy/core";
import { computed, useSlots } from "vue";

export interface AeIconProps {
  name?: AeIconName;
  size?: AeSize;
  label?: string;
}

const props = withDefaults(defineProps<AeIconProps>(), {
  name: undefined,
  size: "md",
  label: undefined,
});

const slots = useSlots();

const hasCustomSlot = computed(() => Boolean(slots.icon || slots.default));

const classes = computed(() => [
  "ae-i",
  props.size !== "md" ? `ae-i--${props.size}` : undefined,
  hasCustomSlot.value ? "ae-i--custom" : props.name ? `ae-i-${props.name}` : undefined,
]);

const a11yAttrs = computed(() =>
  props.label ? { role: "img", "aria-label": props.label } : { "aria-hidden": "true" as const },
);
</script>

<template>
  <i :class="classes" v-bind="a11yAttrs">
    <slot v-if="$slots.icon" name="icon" />
    <slot v-else-if="$slots.default" />
  </i>
</template>
