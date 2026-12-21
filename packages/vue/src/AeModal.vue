<script setup lang="ts">
import type { AeIconName, AeModalSize, AeTone } from "@applied-entropy/core";
import { computed, useId, useTemplateRef } from "vue";
import AeIcon from "./AeIcon.vue";
import { useDialog } from "./composables/useDialog.js";

export interface AeModalProps {
  title?: string;
  description?: string;
  size?: AeModalSize;
  icon?: AeIconName;
  tone?: AeTone;
  alert?: boolean;
  persistent?: boolean;
  lightDismiss?: boolean;
  closeLabel?: string;
  hideClose?: boolean;
}

const props = withDefaults(defineProps<AeModalProps>(), {
  title: undefined,
  description: undefined,
  size: "md",
  icon: undefined,
  tone: "info",
  alert: false,
  persistent: false,
  lightDismiss: undefined,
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

const canLightDismiss = computed(() => {
  if (props.persistent) {
    return false;
  }
  return props.lightDismiss ?? !props.alert;
});

const classes = computed(() => [
  "ae-modal",
  props.size !== "md" ? `ae-modal--${props.size}` : undefined,
]);

const iconClasses = computed(() => [
  "ae-modal__icon",
  props.tone !== "info" ? `ae-modal__icon--${props.tone}` : undefined,
]);

const { show, hide, handleBackdropClick, handleCancel, handleClose } = useDialog({
  dialogRef,
  open,
  persistent: () => props.persistent,
  canLightDismiss: () => canLightDismiss.value,
  onCancel: () => emit("cancel"),
  onClose: (returnValue) => emit("close", returnValue),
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
    data-ae-vue
    :class="classes"
    :role="alert ? 'alertdialog' : undefined"
    :aria-labelledby="title || $slots.header ? `${uid}-t` : undefined"
    :aria-describedby="description ? `${uid}-d` : undefined"
    @click="handleBackdropClick"
    @cancel="handleCancel"
    @close="handleClose"
  >
    <div v-if="$slots.header || title || !hideClose" class="ae-modal__header">
      <slot name="header" :title-id="`${uid}-t`" :desc-id="`${uid}-d`" :close="hide">
        <span v-if="icon || $slots.icon" :class="iconClasses">
          <slot name="icon">
            <AeIcon v-if="icon" :name="icon" />
          </slot>
        </span>
        <div class="ae-modal__heading">
          <h2 v-if="title" :id="`${uid}-t`" class="ae-modal__title">{{ title }}</h2>
          <p v-if="description" :id="`${uid}-d`" class="ae-modal__desc">{{ description }}</p>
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

    <div v-if="$slots.default" class="ae-modal__body">
      <slot :close="hide" />
    </div>

    <div v-if="$slots.footer" class="ae-modal__footer">
      <slot name="footer" :close="hide" />
    </div>
  </dialog>
</template>
