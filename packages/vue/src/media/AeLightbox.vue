<script setup lang="ts">
import {
  AE_LIGHTBOX_ERROR_MESSAGE,
  AE_LIGHTBOX_LOADING_MESSAGE,
  clampMediaIndex,
  formatLightboxCounter,
  resolveMediaNavKey,
  stepMediaIndex,
  type AeLightboxItem,
  type AeLightboxState,
} from "@applied-entropy/core/media";
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from "vue";
import AeIcon from "../AeIcon.vue";

export interface AeLightboxProps {
  items: readonly AeLightboxItem[];
  label?: string;
  closeLabel?: string;
  prevLabel?: string;
  nextLabel?: string;
  loadingMessage?: string;
  errorMessage?: string;
  wrap?: boolean;
}

const props = withDefaults(defineProps<AeLightboxProps>(), {
  label: "Image viewer",
  closeLabel: "Close",
  prevLabel: "Previous image",
  nextLabel: "Next image",
  loadingMessage: AE_LIGHTBOX_LOADING_MESSAGE,
  errorMessage: AE_LIGHTBOX_ERROR_MESSAGE,
  wrap: false,
});

const open = defineModel<boolean>("open", { default: false });
const index = defineModel<number>("index", { default: 0 });

const emit = defineEmits<{
  close: [];
}>();

const dialogRef = useTemplateRef<HTMLDialogElement>("dialogEl");
const imgRef = useTemplateRef<HTMLImageElement>("imgEl");
const loadState = ref<AeLightboxState>("idle");
let opener: HTMLElement | null = null;
let pointerStartX: number | null = null;

const clampedIndex = computed(() => clampMediaIndex(index.value, props.items.length));
const activeItem = computed(() =>
  clampedIndex.value >= 0 ? props.items[clampedIndex.value] : undefined,
);
const counterText = computed(() => formatLightboxCounter(clampedIndex.value, props.items.length));
const isSingle = computed(() => props.items.length < 2);
const prevDisabled = computed(
  () => props.items.length < 2 || (!props.wrap && clampedIndex.value <= 0),
);
const nextDisabled = computed(
  () => props.items.length < 2 || (!props.wrap && clampedIndex.value >= props.items.length - 1),
);

const dataState = computed(() => {
  if (loadState.value === "loading" || loadState.value === "error") {
    return loadState.value;
  }
  return undefined;
});

const statusText = computed(() => {
  if (loadState.value === "loading") {
    return props.loadingMessage;
  }
  if (loadState.value === "error") {
    return props.errorMessage;
  }
  return "";
});

function restoreOpener(): void {
  const target = opener;
  opener = null;
  if (target && target.isConnected) {
    target.focus();
  }
}

function beginImageLoad(): void {
  if (!open.value || !activeItem.value) {
    loadState.value = "idle";
    return;
  }
  loadState.value = "loading";
  void nextTick(() => {
    const img = imgRef.value;
    if (img && img.complete && img.naturalWidth > 0) {
      loadState.value = "ready";
    }
  });
}

function syncDialog(nextOpen: boolean): void {
  const dialog = dialogRef.value;
  if (!dialog) {
    return;
  }
  if (nextOpen && !dialog.open) {
    const active = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    if (active && !dialog.contains(active)) {
      opener = active;
    }
    beginImageLoad();
    dialog.showModal();
  } else if (!nextOpen && dialog.open) {
    dialog.close();
    restoreOpener();
  }
}

function show(startIndex?: number): void {
  if (startIndex !== undefined) {
    index.value = clampMediaIndex(startIndex, props.items.length);
  }
  open.value = true;
}

function hide(): void {
  const dialog = dialogRef.value;
  if (dialog && dialog.open) {
    dialog.close();
    restoreOpener();
  }
  open.value = false;
}

function goTo(targetIndex: number): void {
  if (props.items.length === 0) {
    return;
  }
  index.value = clampMediaIndex(targetIndex, props.items.length);
}

function step(delta: number): void {
  if (props.items.length === 0) {
    return;
  }
  const nextIndex = stepMediaIndex(clampedIndex.value, delta, props.items.length, {
    wrap: props.wrap,
  });
  if (nextIndex !== clampedIndex.value) {
    index.value = nextIndex;
  }
}

function handleClick(event: MouseEvent): void {
  const target = event.target;
  if (
    target === dialogRef.value ||
    (target instanceof Element && target.classList.contains("ae-lightbox__stage"))
  ) {
    hide();
  }
}

function handleKeydown(event: KeyboardEvent): void {
  const nextIndex = resolveMediaNavKey(event.key, clampedIndex.value, props.items.length, {
    wrap: props.wrap,
  });
  if (nextIndex !== null) {
    event.preventDefault();
    if (nextIndex !== clampedIndex.value) {
      index.value = nextIndex;
    }
  }
}

function handlePointerDown(event: PointerEvent): void {
  pointerStartX = event.clientX;
}

function handlePointerUp(event: PointerEvent): void {
  if (pointerStartX !== null && Math.abs(event.clientX - pointerStartX) > 50) {
    step(event.clientX < pointerStartX ? 1 : -1);
  }
  pointerStartX = null;
}

function handleClose(): void {
  open.value = false;
  restoreOpener();
  emit("close");
}

function handleImgLoad(): void {
  loadState.value = "ready";
}

function handleImgError(): void {
  loadState.value = "error";
}

watch(open, (nextOpen) => {
  syncDialog(nextOpen);
});

watch(
  () => [open.value, activeItem.value?.src] as const,
  ([isOpen]) => {
    if (isOpen) {
      beginImageLoad();
    }
  },
);

onMounted(() => {
  if (open.value) {
    syncDialog(true);
  }
});

onBeforeUnmount(() => {
  const dialog = dialogRef.value;
  if (dialog && dialog.open) {
    dialog.close();
  }
  opener = null;
});

defineExpose({
  open: show,
  close: hide,
  next: () => step(1),
  prev: () => step(-1),
  goTo,
  dialog: dialogRef,
});
</script>

<template>
  <dialog
    ref="dialogEl"
    class="ae-lightbox"
    :aria-label="label"
    :data-state="dataState"
    :data-single="isSingle ? '' : undefined"
    @click="handleClick"
    @keydown="handleKeydown"
    @pointerdown="handlePointerDown"
    @pointerup="handlePointerUp"
    @close="handleClose"
  >
    <div class="ae-lightbox__bar">
      <span class="ae-lightbox__count" aria-live="polite">{{ counterText }}</span>
      <button
        class="ae-btn ae-btn--icon"
        type="button"
        data-ae-lightbox-close
        :aria-label="closeLabel"
        @click="hide"
      >
        <AeIcon name="x" />
      </button>
    </div>

    <button
      class="ae-btn ae-btn--icon ae-lightbox__nav ae-lightbox__nav--prev"
      type="button"
      data-ae-lightbox-prev
      :aria-label="prevLabel"
      :disabled="prevDisabled"
      @click="step(-1)"
    >
      <AeIcon name="chevron-left" />
    </button>

    <div class="ae-lightbox__stage">
      <img
        v-if="activeItem"
        ref="imgEl"
        class="ae-lightbox__img"
        :src="activeItem.src"
        :alt="activeItem.alt ?? ''"
        @load="handleImgLoad"
        @error="handleImgError"
      />
      <p class="ae-lightbox__status" role="status">{{ statusText }}</p>
    </div>

    <button
      class="ae-btn ae-btn--icon ae-lightbox__nav ae-lightbox__nav--next"
      type="button"
      data-ae-lightbox-next
      :aria-label="nextLabel"
      :disabled="nextDisabled"
      @click="step(1)"
    >
      <AeIcon name="chevron-right" />
    </button>

    <p class="ae-lightbox__caption">{{ activeItem?.caption ?? "" }}</p>
  </dialog>
</template>
