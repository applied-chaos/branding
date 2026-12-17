<script setup lang="ts">
import type { AeSize } from "@applied-entropy/core";
import { computed, useSlots } from "vue";
import AeSpinner from "./AeSpinner.vue";

export interface AeWaitProps {
  title?: string;
  detail?: string;
  inline?: boolean;
  accent?: boolean;
  size?: AeSize;
  live?: "polite" | "assertive";
}

const props = withDefaults(defineProps<AeWaitProps>(), {
  title: undefined,
  detail: undefined,
  inline: false,
  accent: undefined,
  size: undefined,
  live: undefined,
});

const slots = useSlots();

const resolvedAccent = computed(() => (props.accent !== undefined ? props.accent : !props.inline));
const resolvedSize = computed<AeSize>(() => props.size ?? (props.inline ? "sm" : "md"));
const classes = computed(() => ["ae-wait", props.inline ? "ae-wait--inline" : undefined]);
</script>

<template>
  <component :is="inline ? 'span' : 'div'" :class="classes" role="status" :aria-live="live">
    <AeSpinner :size="resolvedSize" :accent="resolvedAccent" decorative />
    <span v-if="inline">
      <slot>{{ title }}</slot>
    </span>
    <p v-else>
      <strong v-if="title">{{ title }}</strong>
      <span v-if="detail" class="ae-wait__detail">{{ detail }}</span>
      <slot v-if="!title && !detail" />
      <span v-else-if="slots.default" class="ae-wait__detail"><slot /></span>
    </p>
  </component>
</template>
