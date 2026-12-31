<script setup lang="ts">
import type { AeDrawerSide, AeDrawerSize } from "@applied-entropy/core";
import { computed, useId, useTemplateRef } from "vue";
import AeIcon from "./AeIcon.vue";
import { useDialog } from "./composables/useDialog.js";

export interface AeDrawerProps {
  title?: string;
  description?: string;
  side?: AeDrawerSide;
  size?: AeDrawerSize;
  lightDismiss?: boolean;
  persistent?: boolean;
  closeLabel?: string;
  hideClose?: boolean;
  stacked?: boolean;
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
  stacked: false,
});

const open = defineModel<boolean>("open", { default: false });

const emit = defineEmits<{
  close: [returnValue: string];
  cancel: [];
}>();

const dialogRef = useTemplateRef<HTMLDialogElement>("dialogEl");
const uid = useId();

const classes = computed(() => [
  "ae-drawer",
  props.side === "left" ? "ae-drawer--left" : undefined,
  props.size !== "md" ? `ae-drawer--${props.size}` : undefined,
]);

const { show, hide, handleBackdropClick, handleCancel, handleClose } = useDialog({
  dialogRef,
  open,
  persistent: () => props.persistent,
  canLightDismiss: () => !props.persistent && props.lightDismiss,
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

    <div v-if="$slots.default" class="ae-drawer__body" :class="{ 'ae-stack': stacked }">
      <slot :close="hide" />
    </div>

    <div v-if="$slots.footer" class="ae-drawer__footer">
      <slot name="footer" :close="hide" />
    </div>
  </dialog>
</template>
