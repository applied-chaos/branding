<script setup lang="ts">
import type { AeIconName } from "@applied-entropy/core";
import { computed, useSlots } from "vue";
import AeIcon from "./AeIcon.vue";

export type AeEmptyVariant = "default" | "boxed" | "sm" | "card";

export interface AeEmptyProps {
  title?: string;
  titleTag?: "p" | "h2" | "h3" | "h4";
  description?: string;
  icon?: AeIconName;
  variant?: AeEmptyVariant;
  boxed?: boolean;
}

const props = withDefaults(defineProps<AeEmptyProps>(), {
  title: undefined,
  titleTag: "p",
  description: undefined,
  icon: undefined,
  variant: "default",
  boxed: false,
});

const slots = useSlots();

const classes = computed(() => [
  "ae-empty",
  props.variant !== "default" ? `ae-empty--${props.variant}` : undefined,
  props.boxed && props.variant !== "boxed" ? "ae-empty--boxed" : undefined,
]);
</script>

<template>
  <div :class="classes">
    <slot name="illustration">
      <span v-if="slots.icon || icon" class="ae-empty__icon">
        <slot name="icon">
          <AeIcon v-if="icon" :name="icon" />
        </slot>
      </span>
    </slot>
    <component :is="titleTag" v-if="title" class="ae-empty__title">{{ title }}</component>
    <p v-if="description || slots.default" class="ae-empty__text">
      <slot>{{ description }}</slot>
    </p>
    <div v-if="slots.actions" class="ae-empty__actions">
      <slot name="actions" />
    </div>
    <slot name="note" />
  </div>
</template>
