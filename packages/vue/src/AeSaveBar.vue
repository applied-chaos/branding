<script setup lang="ts">
import { formatUnsavedChanges } from "@applied-entropy/core";
import { computed } from "vue";
import AeButton from "./AeButton.vue";

export interface AeSaveBarProps {
  open?: boolean;
  count?: number;
  message?: string;
  label?: string;
  discardLabel?: string;
  saveLabel?: string;
  saving?: boolean;
  disabled?: boolean;
  saveType?: "button" | "submit";
}

const props = withDefaults(defineProps<AeSaveBarProps>(), {
  open: undefined,
  count: 0,
  message: undefined,
  label: "Unsaved changes",
  discardLabel: "Discard",
  saveLabel: "Save changes",
  saving: false,
  disabled: false,
  saveType: "button",
});

const emit = defineEmits<{
  discard: [];
  save: [];
}>();

const isOpen = computed(() => (props.open !== undefined ? props.open : props.count > 0));

const text = computed(() => {
  if (props.message !== undefined) {
    return props.message;
  }
  const docLang = typeof document !== "undefined" ? document.documentElement.lang : undefined;
  return formatUnsavedChanges(props.count, docLang);
});
</script>

<template>
  <div class="ae-savebar" role="region" :aria-label="label" :hidden="!isOpen">
    <span class="ae-savebar__text" aria-live="polite">
      <slot>{{ text }}</slot>
    </span>
    <slot name="actions">
      <AeButton
        variant="ghost"
        type="button"
        :disabled="disabled || saving"
        @click="emit('discard')"
      >
        {{ discardLabel }}
      </AeButton>
      <AeButton
        variant="primary"
        :type="saveType"
        :busy="saving"
        :disabled="disabled"
        @click="emit('save')"
      >
        {{ saveLabel }}
      </AeButton>
    </slot>
  </div>
</template>
