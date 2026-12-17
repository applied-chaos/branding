<script setup lang="ts">
import type { AeIconName, AeSize, AeTone } from "@applied-entropy/core";
import { computed, type Component } from "vue";
import AeIcon from "./AeIcon.vue";
import { useLinkComponent } from "./composables/useLinkComponent.js";

export interface AeTagProps {
  tone?: AeTone;
  size?: AeSize;
  icon?: AeIconName;
  href?: string;
  to?: string | Record<string, unknown>;
  removable?: boolean;
  removeLabel?: string;
  selectable?: boolean;
  disabled?: boolean;
}

const props = withDefaults(defineProps<AeTagProps>(), {
  tone: "neutral",
  size: "md",
  icon: undefined,
  href: undefined,
  to: undefined,
  removable: false,
  removeLabel: "Remove tag",
  selectable: false,
  disabled: false,
});

const emit = defineEmits<{
  remove: [];
}>();

const selected = defineModel<boolean>("selected", { default: false });

const linkComponent = useLinkComponent();

const isRouterLink = computed(() => !props.selectable && props.to !== undefined && !props.disabled);
const isAnchor = computed(
  () =>
    !props.selectable && (props.href !== undefined || (props.to !== undefined && props.disabled)),
);

const tag = computed<string | Component>(() => {
  if (props.selectable) {
    return "button";
  }
  if (isRouterLink.value) {
    return linkComponent.value;
  }
  if (isAnchor.value) {
    return "a";
  }
  return "span";
});

const classes = computed(() => [
  "ae-tag",
  props.tone !== "neutral" ? `ae-tag--${props.tone}` : undefined,
  props.size !== "md" ? `ae-tag--${props.size}` : undefined,
]);

const elementBindings = computed(() => {
  const attrs: Record<string, unknown> = {};
  if (props.selectable) {
    attrs.type = "button";
    attrs["aria-pressed"] = String(selected.value);
    if (props.disabled) {
      attrs.disabled = true;
    }
  } else if (isRouterLink.value) {
    attrs.to = props.to;
    if (linkComponent.value === "a" && typeof props.to === "string") {
      attrs.href = props.to;
    }
  } else if (isAnchor.value) {
    if (props.disabled) {
      attrs.role = "link";
      attrs["aria-disabled"] = "true";
    } else if (props.href !== undefined) {
      attrs.href = props.href;
    }
  } else if (props.disabled) {
    attrs["aria-disabled"] = "true";
  }
  return attrs;
});

function handleToggle(): void {
  if (!props.selectable || props.disabled) {
    return;
  }
  selected.value = !selected.value;
}

function handleRemove(): void {
  if (props.disabled) {
    return;
  }
  emit("remove");
}
</script>

<template>
  <component :is="tag" :class="classes" v-bind="elementBindings" @click="handleToggle">
    <i v-if="selectable" class="ae-i ae-i-check ae-tag__check" aria-hidden="true" />
    <slot name="icon">
      <AeIcon v-if="icon" :name="icon" />
    </slot>
    <slot />
    <button
      v-if="removable && !selectable"
      type="button"
      class="ae-tag__remove"
      :aria-label="removeLabel"
      :disabled="disabled"
      @click.stop="handleRemove"
    >
      <AeIcon name="x" />
    </button>
  </component>
</template>
