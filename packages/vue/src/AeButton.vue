<script setup lang="ts">
import {
  formatCount,
  type AeButtonVariant,
  type AeIconName,
  type AeSize,
} from "@applied-entropy/core";
import { computed, type Component } from "vue";
import AeIcon from "./AeIcon.vue";
import { useLinkComponent } from "./composables/useLinkComponent.js";

export interface AeButtonProps {
  variant?: AeButtonVariant;
  size?: AeSize;
  icon?: AeIconName;
  trailingIcon?: AeIconName;
  iconOnly?: boolean;
  block?: boolean;
  count?: number | string;
  countMax?: number;
  busy?: boolean;
  disabled?: boolean;
  type?: "button" | "submit" | "reset";
  href?: string;
  to?: string | Record<string, unknown>;
  as?: string | Component;
}

const props = withDefaults(defineProps<AeButtonProps>(), {
  variant: "ghost",
  size: "md",
  icon: undefined,
  trailingIcon: undefined,
  iconOnly: false,
  block: false,
  count: undefined,
  countMax: 99,
  busy: false,
  disabled: false,
  type: "button",
  href: undefined,
  to: undefined,
  as: undefined,
});

const pressed = defineModel<boolean | undefined>("pressed", { default: undefined });

const linkComponent = useLinkComponent();

const isRouterLink = computed(() => props.to !== undefined && !props.disabled && !props.busy);
const isAnchor = computed(
  () => props.href !== undefined || (props.to !== undefined && !isRouterLink.value),
);

const tag = computed<string | Component>(() => {
  if (props.as) {
    return props.as;
  }
  if (isRouterLink.value) {
    return linkComponent.value;
  }
  if (isAnchor.value) {
    return "a";
  }
  return "button";
});

const isNativeButton = computed(() => tag.value === "button");
const isInteractiveDisabled = computed(() => props.disabled || props.busy);

const classes = computed(() => [
  "ae-btn",
  `ae-btn--${props.variant}`,
  props.size !== "md" ? `ae-btn--${props.size}` : undefined,
  props.iconOnly ? "ae-btn--icon" : undefined,
  props.block ? "ae-btn--block" : undefined,
]);

const formattedCount = computed(() =>
  props.count !== undefined ? formatCount(props.count, props.countMax) : undefined,
);

const elementBindings = computed(() => {
  const attrs: Record<string, unknown> = {};

  if (isNativeButton.value) {
    attrs.type = props.type;
    if (props.disabled) {
      attrs.disabled = true;
    }
  } else if (isRouterLink.value) {
    attrs.to = props.to;
    if (linkComponent.value === "a" && typeof props.to === "string") {
      attrs.href = props.to;
    }
  } else if (isAnchor.value) {
    if (isInteractiveDisabled.value) {
      attrs.role = "link";
    } else if (props.href !== undefined) {
      attrs.href = props.href;
    }
  }

  if (props.busy) {
    attrs["aria-busy"] = "true";
    attrs["aria-disabled"] = "true";
  } else if (props.disabled && !isNativeButton.value) {
    attrs["aria-disabled"] = "true";
  }

  if (pressed.value !== undefined) {
    attrs["aria-pressed"] = String(pressed.value);
  }

  return attrs;
});

function handleClick(event: MouseEvent): void {
  if (isInteractiveDisabled.value) {
    event.preventDefault();
    event.stopImmediatePropagation();
    return;
  }
  if (pressed.value !== undefined) {
    pressed.value = !pressed.value;
  }
}
</script>

<template>
  <component :is="tag" :class="classes" v-bind="elementBindings" @click="handleClick">
    <slot name="icon">
      <AeIcon v-if="icon" :name="icon" />
    </slot>
    <slot />
    <span v-if="formattedCount !== undefined" class="ae-btn__count">{{ formattedCount }}</span>
    <slot name="trailing-icon">
      <AeIcon v-if="trailingIcon" :name="trailingIcon" />
    </slot>
  </component>
</template>
