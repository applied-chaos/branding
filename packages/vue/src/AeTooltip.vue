<script setup lang="ts">
import {
  attachTooltipPositioning,
  type AeTooltipAnchorHandle,
  type AeTooltipPlacement,
} from "@applied-entropy/core";
import { computed, onBeforeUnmount, onMounted, ref, useId, useTemplateRef, watch } from "vue";

export interface AeTooltipProps {
  content?: string;
  placement?: AeTooltipPlacement;
  offset?: number;
  margin?: number;
  forceFallback?: boolean;
  disabled?: boolean;
}

const props = withDefaults(defineProps<AeTooltipProps>(), {
  content: undefined,
  placement: "top",
  offset: 8,
  margin: 8,
  forceFallback: false,
  disabled: false,
});

const hostRef = useTemplateRef<HTMLElement>("host");
const tipRef = useTemplateRef<HTMLElement>("tip");
const tipId = useId();
const open = ref(false);
const dismissed = ref(false);
let anchorHandle: AeTooltipAnchorHandle | null = null;
let linkedTrigger: HTMLElement | null = null;
let addedDescribedBy = false;

const tooltipClasses = computed(() => [
  "ae-tooltip",
  props.placement !== "top" ? `ae-tooltip--${props.placement}` : undefined,
]);

function resolveTrigger(): HTMLElement | null {
  const host = hostRef.value;
  if (!host) {
    return null;
  }
  for (const child of host.children) {
    if (child instanceof HTMLElement && child !== tipRef.value) {
      return child;
    }
  }
  return host;
}

function linkAriaDescribedBy(): void {
  const trigger = resolveTrigger();
  if (!trigger) {
    return;
  }
  const existing = (trigger.getAttribute("aria-describedby") ?? "").split(/\s+/).filter(Boolean);
  if (!existing.includes(tipId)) {
    trigger.setAttribute("aria-describedby", [...existing, tipId].join(" "));
    linkedTrigger = trigger;
    addedDescribedBy = true;
  }
}

function unlinkAriaDescribedBy(): void {
  if (!linkedTrigger || !addedDescribedBy) {
    return;
  }
  const remaining = (linkedTrigger.getAttribute("aria-describedby") ?? "")
    .split(/\s+/)
    .filter((token) => token && token !== tipId);
  if (remaining.length === 0) {
    linkedTrigger.removeAttribute("aria-describedby");
  } else {
    linkedTrigger.setAttribute("aria-describedby", remaining.join(" "));
  }
  linkedTrigger = null;
  addedDescribedBy = false;
}

function attachPositioning(): void {
  anchorHandle?.destroy();
  anchorHandle = null;
  const host = hostRef.value;
  const tip = tipRef.value;
  if (!host || !tip) {
    return;
  }
  const anchorEl = props.forceFallback ? (resolveTrigger() ?? host) : host;
  anchorHandle = attachTooltipPositioning(anchorEl, tip, {
    placement: props.placement,
    offset: props.offset,
    margin: props.margin,
    forceFallback: props.forceFallback,
  });
}

function handleDocumentKeyDown(event: KeyboardEvent): void {
  if (event.key !== "Escape") {
    return;
  }
  if (open.value || hostRef.value?.matches(":hover, :focus-within")) {
    dismissed.value = true;
    open.value = false;
  }
}

function handleEnter(): void {
  if (props.disabled || dismissed.value) {
    return;
  }
  open.value = true;
  anchorHandle?.update({
    placement: props.placement,
    offset: props.offset,
    margin: props.margin,
  });
}

function handleLeave(): void {
  requestAnimationFrame(() => {
    const host = hostRef.value;
    if (!host || !host.matches(":hover, :focus-within")) {
      open.value = false;
      dismissed.value = false;
    }
  });
}

const shown = computed(() => open.value && !props.disabled && !dismissed.value);

// Manual popover keeps the tip in the top layer, above open menus and dialogs
watch(
  shown,
  (visible) => {
    const tip = tipRef.value;
    if (!tip || typeof tip.showPopover !== "function") {
      return;
    }
    const isOpen = tip.matches(":popover-open");
    if (visible && !isOpen) {
      tip.showPopover();
      anchorHandle?.update({
        placement: props.placement,
        offset: props.offset,
        margin: props.margin,
      });
    } else if (!visible && isOpen) {
      tip.hidePopover();
    }
  },
  { flush: "post" },
);

watch(open, (active) => {
  if (active) {
    document.addEventListener("keydown", handleDocumentKeyDown);
  } else {
    document.removeEventListener("keydown", handleDocumentKeyDown);
  }
});

watch(
  () => [props.placement, props.offset, props.margin, props.forceFallback] as const,
  () => {
    attachPositioning();
  },
);

onMounted(() => {
  linkAriaDescribedBy();
  attachPositioning();
});

onBeforeUnmount(() => {
  document.removeEventListener("keydown", handleDocumentKeyDown);
  anchorHandle?.destroy();
  anchorHandle = null;
  unlinkAriaDescribedBy();
});
</script>

<template>
  <span
    ref="host"
    data-ae-vue
    class="ae-tooltip-host"
    :data-ae-dismissed="dismissed ? '' : undefined"
    @pointerenter="handleEnter"
    @pointerleave="handleLeave"
    @focusin="handleEnter"
    @focusout="handleLeave"
  >
    <slot :id="tipId" :described-by="tipId" />
    <span
      :id="tipId"
      ref="tip"
      :class="tooltipClasses"
      role="tooltip"
      :data-open="shown ? '' : undefined"
      popover="manual"
    >
      <slot name="content">{{ content }}</slot>
    </span>
  </span>
</template>
