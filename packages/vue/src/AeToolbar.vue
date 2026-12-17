<script setup lang="ts">
import { getNextRovingIndex, isRovingKey, type AeRovingOrientation } from "@applied-entropy/core";
import { onMounted, ref, watch } from "vue";

export interface AeToolbarProps {
  label: string;
  rovingFocus?: boolean;
  orientation?: AeRovingOrientation;
  loop?: boolean;
}

const props = withDefaults(defineProps<AeToolbarProps>(), {
  rovingFocus: false,
  orientation: "horizontal",
  loop: true,
});

const FOCUSABLE_ITEM_SELECTOR =
  'button:not(:disabled):not([aria-disabled="true"]), a[href]:not([aria-disabled="true"]), input:not(:disabled), select:not(:disabled)';

const rootEl = ref<HTMLElement | null>(null);

function getItems(): HTMLElement[] {
  const el = rootEl.value;
  if (!el) {
    return [];
  }
  return Array.from(el.querySelectorAll<HTMLElement>(FOCUSABLE_ITEM_SELECTOR)).filter(
    (item) => !item.hidden && !item.closest("[hidden]"),
  );
}

function syncTabIndices(activeItem?: HTMLElement): void {
  if (!props.rovingFocus) {
    return;
  }
  const items = getItems();
  if (items.length === 0) {
    return;
  }
  const current =
    (activeItem && items.includes(activeItem) ? activeItem : null) ??
    items.find((item) => item.tabIndex === 0) ??
    items[0]!;
  for (const item of items) {
    item.tabIndex = item === current ? 0 : -1;
  }
}

function handleKeydown(event: KeyboardEvent): void {
  if (!props.rovingFocus || !isRovingKey(event.key, props.orientation)) {
    return;
  }
  const items = getItems();
  if (items.length === 0) {
    return;
  }
  const active = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  const currentIndex = active ? items.indexOf(active) : -1;
  if (currentIndex === -1) {
    return;
  }
  const nextIndex = getNextRovingIndex(currentIndex, items.length, event.key, {
    orientation: props.orientation,
    loop: props.loop,
  });
  if (nextIndex === null) {
    return;
  }
  event.preventDefault();
  const nextItem = items[nextIndex]!;
  syncTabIndices(nextItem);
  nextItem.focus();
}

function handleFocusin(event: FocusEvent): void {
  if (!props.rovingFocus) {
    return;
  }
  const target = event.target;
  if (target instanceof HTMLElement && getItems().includes(target)) {
    syncTabIndices(target);
  }
}

onMounted(() => {
  syncTabIndices();
});

watch(
  () => props.rovingFocus,
  (enabled) => {
    if (enabled) {
      syncTabIndices();
    } else {
      for (const item of getItems()) {
        item.removeAttribute("tabindex");
      }
    }
  },
);
</script>

<template>
  <div
    ref="rootEl"
    class="ae-toolbar"
    :role="rovingFocus ? 'toolbar' : 'group'"
    :aria-label="label"
    :aria-orientation="rovingFocus && orientation === 'vertical' ? 'vertical' : undefined"
    @keydown="handleKeydown"
    @focusin="handleFocusin"
  >
    <slot />
  </div>
</template>
