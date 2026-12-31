<script setup lang="ts">
import type { AeIconName } from "@applied-entropy/core";
import { computed, useSlots } from "vue";
import AeIcon from "./AeIcon.vue";
import {
  resolveLinkTarget,
  useLinkComponent,
  type AeLinkLocation,
} from "./composables/useLinkComponent.js";

export type AeListCurrent = boolean | "page" | "step" | "location" | "date" | "time";

export interface AeListItemProps {
  title?: string;
  meta?: string;
  icon?: AeIconName;
  to?: AeLinkLocation;
  href?: string;
  interactive?: boolean;
  tall?: boolean;
  current?: AeListCurrent;
  disabled?: boolean;
  chevron?: boolean;
}

const props = defineProps<AeListItemProps>();

const emit = defineEmits<{
  click: [event: MouseEvent];
}>();

const slots = useSlots();
const linkComponent = useLinkComponent();

const resolved = computed(() => {
  if (props.to !== undefined || props.href !== undefined) {
    return resolveLinkTarget(
      linkComponent.value,
      {
        ...(props.to !== undefined ? { to: props.to } : {}),
        ...(props.href !== undefined ? { href: props.href } : {}),
        ...(props.disabled !== undefined ? { disabled: props.disabled } : {}),
      },
      "div",
    );
  }
  if (props.interactive) {
    return {
      component: "button",
      attrs: {
        type: "button",
        disabled: props.disabled || undefined,
      },
    };
  }
  return {
    component: "div",
    attrs: props.disabled ? { "aria-disabled": "true" } : {},
  };
});

const ariaCurrent = computed(() => {
  if (props.current === true) {
    return "true";
  }
  if (typeof props.current === "string") {
    return props.current;
  }
  return undefined;
});

const hasLead = computed(() => Boolean(slots.lead || props.icon));
const hasTrail = computed(() => Boolean(slots.trail || props.chevron));

function handleClick(event: MouseEvent) {
  if (props.disabled) {
    event.preventDefault();
    return;
  }
  emit("click", event);
}
</script>

<template>
  <li>
    <component
      :is="resolved.component"
      class="ae-list__item"
      :class="{ 'ae-list__item--tall': tall }"
      :aria-current="ariaCurrent"
      v-bind="resolved.attrs"
      @click="handleClick"
    >
      <span v-if="hasLead" class="ae-list__lead">
        <slot name="lead">
          <AeIcon v-if="icon" :name="icon" />
        </slot>
      </span>
      <span class="ae-list__body">
        <slot>
          <span v-if="title || $slots.title" class="ae-list__title">
            <slot name="title">{{ title }}</slot>
          </span>
          <span v-if="meta || $slots.meta" class="ae-list__meta">
            <slot name="meta">{{ meta }}</slot>
          </span>
          <span v-if="$slots.note" class="ae-list__meta">
            <slot name="note" />
          </span>
        </slot>
      </span>
      <span v-if="hasTrail" class="ae-list__trail">
        <slot name="trail">
          <AeIcon v-if="chevron" name="chevron-right" />
        </slot>
      </span>
    </component>
  </li>
</template>
