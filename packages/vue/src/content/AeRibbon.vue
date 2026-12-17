<script setup lang="ts">
import { computed, type Component } from "vue";
import { useLinkComponent } from "../composables/useLinkComponent.js";

export interface AeRibbonProps {
  accent?: boolean;
  href?: string;
  to?: string | Record<string, unknown>;
  as?: "span" | "button" | "a";
}

const props = withDefaults(defineProps<AeRibbonProps>(), {
  accent: false,
  href: undefined,
  to: undefined,
  as: undefined,
});

const linkComponent = useLinkComponent();

const rootTag = computed<string | Component>(() => {
  if (props.as) {
    return props.as;
  }
  if (props.to !== undefined) {
    return linkComponent.value;
  }
  if (props.href !== undefined) {
    return "a";
  }
  return "span";
});

const rootBindings = computed(() => {
  if (rootTag.value === "button") {
    return { type: "button" };
  }
  if (props.to !== undefined) {
    return {
      to: props.to,
      ...(linkComponent.value === "a" && typeof props.to === "string" ? { href: props.to } : {}),
    };
  }
  if (props.href !== undefined) {
    return { href: props.href };
  }
  return {};
});

const classes = computed(() => ["ae-ribbon", props.accent ? "ae-ribbon--accent" : undefined]);
</script>

<template>
  <component :is="rootTag" :class="classes" v-bind="rootBindings">
    <slot />
  </component>
</template>
