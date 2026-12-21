<script setup lang="ts">
import type { AePlacement } from "@applied-entropy/core";
import { computed, useId, useTemplateRef } from "vue";
import { useAnchoredPopover } from "./composables/useAnchoredPopover.js";

export interface AePopoverProps {
  placement?: AePlacement;
  title?: string;
  label?: string;
  offset?: number;
  margin?: number;
  forceFallback?: boolean;
  popover?: "auto" | "manual";
  role?: string;
}

const props = withDefaults(defineProps<AePopoverProps>(), {
  placement: "bottom-start",
  title: undefined,
  label: undefined,
  offset: 6,
  margin: 8,
  forceFallback: false,
  popover: "auto",
  role: "dialog",
});

const open = defineModel<boolean>("open", { default: false });

const hostRef = useTemplateRef<HTMLElement>("host");
const popoverRef = useTemplateRef<HTMLElement>("popoverEl");
const uid = useId();

const popoverClasses = computed(() => [
  "ae-popover",
  props.placement.startsWith("top") ? "ae-popover--top" : undefined,
  props.placement.endsWith("end") ? "ae-popover--end" : undefined,
]);

const triggerAttrs = computed(() => ({
  popovertarget: uid,
  "data-ae-vue": "",
  "aria-haspopup": props.role === "dialog" ? "dialog" : undefined,
  "aria-expanded": String(open.value),
}));

const { mode, show, hide, toggle, handleBeforeToggle, handleToggle } = useAnchoredPopover({
  hostRef,
  popoverRef,
  open,
  uid,
  placement: () => props.placement,
  offset: () => props.offset,
  margin: () => props.margin,
  forceFallback: () => props.forceFallback,
  onOpen: (pop) => {
    pop?.querySelector<HTMLElement>("[autofocus]")?.focus();
  },
});

defineExpose({
  open: show,
  close: hide,
  toggle,
  mode,
});
</script>

<template>
  <span ref="host" class="ae-popover-host">
    <slot
      :id="uid"
      name="trigger"
      :open="open"
      :toggle="toggle"
      :close="hide"
      :attrs="triggerAttrs"
    />
    <div
      :id="uid"
      ref="popoverEl"
      :class="popoverClasses"
      :popover="popover"
      :role="role"
      :aria-labelledby="title ? `${uid}-t` : undefined"
      :aria-label="!title ? label : undefined"
      @beforetoggle="handleBeforeToggle"
      @toggle="handleToggle"
    >
      <h2 v-if="title" :id="`${uid}-t`" class="ae-popover__title">{{ title }}</h2>
      <slot :close="hide" />
      <div v-if="$slots.footer" class="ae-popover__footer">
        <slot name="footer" :close="hide" />
      </div>
    </div>
  </span>
</template>
