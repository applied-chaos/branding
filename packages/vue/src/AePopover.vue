<script setup lang="ts">
import {
  attachAnchorPositioning,
  type AeAnchorHandle,
  type AePlacement,
} from "@applied-entropy/core";
import { computed, onBeforeUnmount, onMounted, ref, useId, useTemplateRef, watch } from "vue";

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
const mode = ref<"native" | "fallback">("native");
let anchorHandle: AeAnchorHandle | null = null;
let lastTrigger: HTMLElement | null = null;

const popoverClasses = computed(() => [
  "ae-popover",
  props.placement.startsWith("top") ? "ae-popover--top" : undefined,
  props.placement.endsWith("end") ? "ae-popover--end" : undefined,
]);

const triggerAttrs = computed(() => ({
  popovertarget: uid,
  "aria-haspopup": props.role === "dialog" ? "dialog" : undefined,
  "aria-expanded": String(open.value),
}));

function resolveTrigger(): HTMLElement | null {
  const host = hostRef.value;
  if (!host) {
    return null;
  }
  const byTarget = host.querySelector<HTMLElement>(`[popovertarget="${uid}"]`);
  if (byTarget) {
    return byTarget;
  }
  for (const child of host.children) {
    if (child instanceof HTMLElement && child !== popoverRef.value) {
      return child;
    }
  }
  return null;
}

function attachAnchor(): void {
  anchorHandle?.destroy();
  anchorHandle = null;
  const trigger = resolveTrigger();
  const pop = popoverRef.value;
  if (!trigger || !pop) {
    return;
  }
  anchorHandle = attachAnchorPositioning(trigger, pop, {
    placement: props.placement,
    offset: props.offset,
    margin: props.margin,
    forceFallback: props.forceFallback,
  });
  mode.value = anchorHandle.mode;
}

function syncPopoverState(nextOpen: boolean): void {
  const pop = popoverRef.value;
  if (!pop || typeof pop.showPopover !== "function") {
    return;
  }
  const currentlyOpen = pop.matches(":popover-open");
  if (nextOpen && !currentlyOpen) {
    const active = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    lastTrigger = active && !pop.contains(active) ? active : resolveTrigger();
    pop.showPopover();
    anchorHandle?.update({
      placement: props.placement,
      offset: props.offset,
      margin: props.margin,
    });
  } else if (!nextOpen && currentlyOpen) {
    pop.hidePopover();
  }
}

function show(): void {
  open.value = true;
}

function hide(): void {
  open.value = false;
}

function toggle(): void {
  open.value = !open.value;
}

function handleBeforeToggle(event: Event): void {
  if ("newState" in event) {
    const nextOpen = (event as ToggleEvent).newState === "open";
    if (nextOpen) {
      const active = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      if (active && !popoverRef.value?.contains(active)) {
        lastTrigger = active;
      }
    }
    if (open.value !== nextOpen) {
      open.value = nextOpen;
    }
  }
}

function handleToggle(event: Event): void {
  const pop = popoverRef.value;
  const nextOpen =
    "newState" in event
      ? (event as ToggleEvent).newState === "open"
      : Boolean(pop?.matches(":popover-open"));
  if (open.value !== nextOpen) {
    open.value = nextOpen;
  }
  if (nextOpen) {
    anchorHandle?.update({
      placement: props.placement,
      offset: props.offset,
      margin: props.margin,
    });
    pop?.querySelector<HTMLElement>("[autofocus]")?.focus();
  } else if (
    lastTrigger &&
    lastTrigger.isConnected &&
    (document.activeElement === document.body || document.activeElement === null)
  ) {
    lastTrigger.focus();
    lastTrigger = null;
  }
}

watch(open, (nextOpen) => {
  syncPopoverState(nextOpen);
});

watch(
  () => [props.placement, props.offset, props.margin, props.forceFallback] as const,
  () => {
    attachAnchor();
    if (open.value) {
      anchorHandle?.update({
        placement: props.placement,
        offset: props.offset,
        margin: props.margin,
      });
    }
  },
);

onMounted(() => {
  attachAnchor();
  if (open.value) {
    syncPopoverState(true);
  }
});

onBeforeUnmount(() => {
  anchorHandle?.destroy();
  anchorHandle = null;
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
