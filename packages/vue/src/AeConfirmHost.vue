<script setup lang="ts">
import { onBeforeUnmount, onMounted, useId, useTemplateRef, watch } from "vue";
import AeIcon from "./AeIcon.vue";
import { useConfirmHostState } from "./composables/useConfirm.js";

const { active, resolveCurrent, cancelAll } = useConfirmHostState();
const dialogRef = useTemplateRef<HTMLDialogElement>("dialogEl");
const uid = useId();
let opener: HTMLElement | null = null;

function restoreOpener(): void {
  const target = opener;
  opener = null;
  if (target && target.isConnected) {
    target.focus();
  }
}

function finish(confirmed: boolean): void {
  const dialog = dialogRef.value;
  if (dialog && dialog.open) {
    dialog.close();
  }
  restoreOpener();
  resolveCurrent(confirmed);
}

function syncDialog(): void {
  const dialog = dialogRef.value;
  if (!dialog) {
    return;
  }
  if (active.value) {
    if (!dialog.open) {
      const currentFocus =
        document.activeElement instanceof HTMLElement ? document.activeElement : null;
      if (currentFocus && !dialog.contains(currentFocus)) {
        opener = currentFocus;
      }
      dialog.showModal();
    }
  } else if (dialog.open) {
    dialog.close();
    restoreOpener();
  }
}

function handleBackdropClick(event: MouseEvent): void {
  if (active.value?.options.lightDismiss && event.target === dialogRef.value) {
    finish(false);
  }
}

function handleCancel(event: Event): void {
  event.preventDefault();
  finish(false);
}

watch(
  active,
  () => {
    syncDialog();
  },
  { flush: "post" },
);

onMounted(() => {
  syncDialog();
});

onBeforeUnmount(() => {
  const dialog = dialogRef.value;
  if (dialog && dialog.open) {
    dialog.close();
  }
  cancelAll();
  opener = null;
});
</script>

<template>
  <dialog
    ref="dialogEl"
    data-ae-vue
    class="ae-modal ae-modal--sm"
    role="alertdialog"
    :aria-labelledby="active ? `${uid}-t` : undefined"
    :aria-describedby="active?.options.message ? `${uid}-d` : undefined"
    @click="handleBackdropClick"
    @cancel="handleCancel"
  >
    <template v-if="active">
      <div class="ae-modal__header">
        <span
          v-if="active.options.icon"
          :class="[
            'ae-modal__icon',
            active.options.tone !== 'info' ? `ae-modal__icon--${active.options.tone}` : undefined,
          ]"
        >
          <AeIcon :name="active.options.icon" />
        </span>
        <div class="ae-modal__heading">
          <h2 :id="`${uid}-t`" class="ae-modal__title">{{ active.options.title }}</h2>
          <p v-if="active.options.message" :id="`${uid}-d`" class="ae-modal__desc">
            {{ active.options.message }}
          </p>
        </div>
        <button
          class="ae-btn ae-btn--icon ae-btn--quiet ae-btn--sm"
          type="button"
          aria-label="Close"
          @click="finish(false)"
        >
          <AeIcon name="x" />
        </button>
      </div>
      <div class="ae-modal__footer">
        <button
          class="ae-btn ae-btn--ghost"
          type="button"
          data-ae-confirm-cancel
          :autofocus="active.options.tone === 'danger' ? true : undefined"
          @click="finish(false)"
        >
          {{ active.options.cancelLabel }}
        </button>
        <button
          :class="[
            'ae-btn',
            active.options.tone === 'danger' ? 'ae-btn--danger' : 'ae-btn--primary',
          ]"
          type="button"
          data-ae-confirm-accept
          @click="finish(true)"
        >
          {{ active.options.confirmLabel }}
        </button>
      </div>
    </template>
  </dialog>
</template>
