<script setup lang="ts">
import { formatCount, type AeBadgeTone, type AeIconName, type AeSize } from "@applied-entropy/core";
import { computed, useSlots } from "vue";
import AeIcon from "./AeIcon.vue";

export interface AeBadgeProps {
  tone?: AeBadgeTone;
  size?: AeSize;
  outline?: boolean;
  dot?: boolean;
  caps?: boolean;
  count?: boolean | number | string;
  countMax?: number;
  icon?: AeIconName;
  label?: string;
}

const props = withDefaults(defineProps<AeBadgeProps>(), {
  tone: "neutral",
  size: "md",
  outline: false,
  dot: false,
  caps: false,
  count: false,
  countMax: 99,
  icon: undefined,
  label: undefined,
});

const slots = useSlots();

const isCount = computed(() => props.count !== false && props.count !== undefined);
const countText = computed(() =>
  typeof props.count === "number" || typeof props.count === "string"
    ? formatCount(props.count, props.countMax)
    : undefined,
);
const hasIcon = computed(() => Boolean(props.icon || slots.icon));
const hasContent = computed(() =>
  Boolean(slots.default || hasIcon.value || countText.value !== undefined),
);
const isBareDot = computed(() => props.dot && !hasContent.value);

const classes = computed(() => [
  "ae-badge",
  props.tone !== "neutral" ? `ae-badge--${props.tone}` : undefined,
  props.size !== "md" ? `ae-badge--${props.size}` : undefined,
  props.outline ? "ae-badge--outline" : undefined,
  props.dot ? "ae-badge--dot" : undefined,
  props.caps ? "ae-badge--caps" : undefined,
  isCount.value ? "ae-badge--count" : undefined,
]);
</script>

<template>
  <span
    v-if="isBareDot"
    :class="classes"
    :role="label ? 'img' : undefined"
    :aria-label="label"
    :aria-hidden="label ? undefined : 'true'"
  />
  <span v-else :class="classes">
    <slot name="icon">
      <AeIcon v-if="icon" :name="icon" />
    </slot>
    <slot>{{ countText }}</slot>
  </span>
</template>
