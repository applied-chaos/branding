<script setup lang="ts">
import { onBeforeUnmount, onMounted, useTemplateRef, watch } from "vue";
import AeIcon from "./AeIcon.vue";
import { useToast } from "./composables/useToast.js";

const { toasts, pushVersion, dismiss, pause, resume } = useToast();
const regionRef = useTemplateRef<HTMLElement>("region");

function promotePopover(): void {
  const el = regionRef.value;
  if (!el || typeof el.showPopover !== "function") {
    return;
  }
  // Hide and re-show so active toasts move above any open <dialog> modal in the browser top layer.
  if (el.matches(":popover-open")) {
    el.hidePopover();
  }
  el.showPopover();
}

function hidePopover(): void {
  const el = regionRef.value;
  if (el && typeof el.hidePopover === "function" && el.matches(":popover-open")) {
    el.hidePopover();
  }
}

watch(
  [toasts, pushVersion],
  ([items], [, prevVersion]) => {
    if (items.length === 0) {
      hidePopover();
      return;
    }
    const el = regionRef.value;
    if (!el) {
      return;
    }
    if (pushVersion.value !== prevVersion || !el.matches(":popover-open")) {
      promotePopover();
    }
  },
  { flush: "post" },
);

onMounted(() => {
  if (toasts.value.length > 0) {
    promotePopover();
  }
});

onBeforeUnmount(() => {
  hidePopover();
});
</script>

<template>
  <div ref="region" class="ae-toasts" role="status" aria-live="polite" popover="manual">
    <div
      v-for="item in toasts"
      :key="item.id"
      :class="['ae-toast', `ae-toast--${item.tone}`]"
      @pointerenter="pause(item.id)"
      @pointerleave="resume(item.id)"
      @focusin="pause(item.id)"
      @focusout="resume(item.id)"
    >
      <AeIcon :name="item.icon" />
      <div class="ae-toast__body">
        <strong>{{ item.title }}</strong>
        <p v-if="item.message">{{ item.message }}</p>
      </div>
      <button
        class="ae-btn ae-btn--icon ae-btn--sm ae-btn--quiet"
        type="button"
        aria-label="Dismiss"
        @click="dismiss(item.id)"
      >
        <AeIcon name="x" />
      </button>
    </div>
  </div>
</template>
