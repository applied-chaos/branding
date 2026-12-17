<script setup lang="ts">
import type { AeDrawerSide, AeDrawerSize } from "@applied-entropy/core";
import { computed, onBeforeUnmount, onMounted, useId, useTemplateRef, watch } from "vue";
import AeIcon from "./AeIcon.vue";

export interface AeDrawerProps {
  title?: string;
  description?: string;
  side?: AeDrawerSide;
  size?: AeDrawerSize;
  lightDismiss?: boolean;
  persistent?: boolean;
  closeLabel?: string;
  hideClose?: boolean;
}

const props = withDefaults(defineProps<AeDrawerProps>(), {
  title: undefined,
  description: undefined,
  side: "right",
  size: "md",
  lightDismiss: true,
  persistent: false,
  closeLabel: "Close",
  hideClose: false,
});

const open = defineModel<boolean>("open", { default: false });

const emit = defineEmits<{
  close: [returnValue: string];
  cancel: [];
}>();

const dialogRef = useTemplateRef<HTMLDialogElement>("dialogEl");
const uid = useId();
let opener: HTMLElement | null = null;

const classes = computed(() => [
  "ae-drawer",
  props.side === "left" ? "ae-drawer--left" : undefined,
  props.size !== "md" ? `ae-drawer--${props.size}` : undefined,
]);

function restoreOpener(): void {
  const target = opener;
  opener = null;
  if (target && target.isConnected) {
    target.focus();
  }
}

function syncDialog(nextOpen: boolean): void {
  const dialog = dialogRef.value;
  if (!dialog || dialog.open === nextOpen) {
    return;
  }
  if (nextOpen) {
    const active = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    if (active && !dialog.contains(active)) {
      opener = active;
    }
    dialog.showModal();
  } else {
    dialog.close();
    restoreOpener();
  }
}

function show(): void {
  open.value = true;
}

function hide(returnValue?: string): void {
  const dialog = dialogRef.value;
  if (dialog && dialog.open) {
    dialog.close(returnValue);
    restoreOpener();
  }
  open.value = false;
}

function handleBackdropClick(event: MouseEvent): void {
  if (!props.persistent && props.lightDismiss && event.target === dialogRef.value) {
    hide("dismiss");
  }
}

function handleCancel(event: Event): void {
  if (props.persistent) {
    event.preventDefault();
    return;
  }
  emit("cancel");
}

function handleClose(): void {
  open.value = false;
  restoreOpener();
  emit("close", dialogRef.value?.returnValue ?? "");
}

watch(open, (nextOpen) => {
  syncDialog(nextOpen);
});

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
  dialog: dialogRef,
});
</script>

<template>
  <dialog
    ref="dialogEl"
    :class="classes"
    :aria-labelledby="title || $slots.header ? `${uid}-t` : undefined"
    :aria-describedby="description ? `${uid}-d` : undefined"
    @click="handleBackdropClick"
    @cancel="handleCancel"
    @close="handleClose"
  >
    <div v-if="$slots.header || title || !hideClose" class="ae-drawer__header">
      <slot name="header" :title-id="`${uid}-t`" :desc-id="`${uid}-d`" :close="hide">
        <div class="ae-drawer__heading">
          <h2 v-if="title" :id="`${uid}-t`" class="ae-drawer__title">{{ title }}</h2>
          <p v-if="description" :id="`${uid}-d`" class="ae-drawer__desc">{{ description }}</p>
        </div>
        <button
          v-if="!hideClose"
          class="ae-btn ae-btn--icon ae-btn--quiet ae-btn--sm"
          type="button"
          :aria-label="closeLabel"
          @click="hide('close')"
        >
          <AeIcon name="x" />
        </button>
      </slot>
    </div>

    <div v-if="$slots.default" class="ae-drawer__body">
      <slot :close="hide" />
    </div>

    <div v-if="$slots.footer" class="ae-drawer__footer">
      <slot name="footer" :close="hide" />
    </div>
  </dialog>
</template>
