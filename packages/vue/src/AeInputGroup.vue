<script setup lang="ts">
import type { AeIconName, AeSize } from "@applied-entropy/core";
import { computed, useSlots } from "vue";
import AeIcon from "./AeIcon.vue";

export interface AeInputGroupProps {
  size?: AeSize;
  prefix?: string;
  suffix?: string;
  leadingIcon?: AeIconName;
  trailingIcon?: AeIconName;
  insetAction?: boolean;
  autoWidth?: boolean;
}

const props = withDefaults(defineProps<AeInputGroupProps>(), {
  size: "md",
  prefix: undefined,
  suffix: undefined,
  leadingIcon: undefined,
  trailingIcon: undefined,
  insetAction: false,
  autoWidth: false,
});

const slots = useSlots();

const classes = computed(() => [
  "ae-input-group",
  props.size === "sm" ? "ae-input-group--sm" : undefined,
  props.insetAction ? "ae-input-group--inset-action" : undefined,
  props.autoWidth ? "ae-input-group--auto" : undefined,
]);

const hasPrefix = computed(() => Boolean(props.prefix) || Boolean(slots.prefix));
const hasSuffix = computed(() => Boolean(props.suffix) || Boolean(slots.suffix));
</script>

<template>
  <div :class="classes">
    <span v-if="hasPrefix" class="ae-input-group__addon">
      <slot name="prefix">{{ prefix }}</slot>
    </span>
    <AeIcon v-if="leadingIcon" :name="leadingIcon" class="ae-input-group__icon" />
    <slot />
    <AeIcon
      v-if="trailingIcon"
      :name="trailingIcon"
      class="ae-input-group__icon ae-input-group__icon--end"
    />
    <slot name="action" />
    <span v-if="hasSuffix" class="ae-input-group__addon">
      <slot name="suffix">{{ suffix }}</slot>
    </span>
    <slot name="append" />
  </div>
</template>
