<script setup lang="ts">
import {
  DEFAULT_COPY_FEEDBACK_MS,
  copyToClipboard,
  type AeButtonVariant,
  type AeIconName,
  type AeSize,
} from "@applied-entropy/core";
import { computed, onBeforeUnmount, ref } from "vue";
import AeIcon from "./AeIcon.vue";

export interface AeCopyButtonProps {
  value: string | (() => string);
  label?: string;
  copiedLabel?: string;
  announcement?: string;
  variant?: AeButtonVariant;
  size?: AeSize;
  icon?: AeIconName;
  copiedIcon?: AeIconName;
  iconOnly?: boolean;
  timeout?: number;
  disabled?: boolean;
}

const props = withDefaults(defineProps<AeCopyButtonProps>(), {
  label: "Copy",
  copiedLabel: "Copied",
  announcement: "Copied to clipboard",
  variant: "ghost",
  size: "md",
  icon: "copy",
  copiedIcon: "check",
  iconOnly: false,
  timeout: DEFAULT_COPY_FEEDBACK_MS,
  disabled: false,
});

const emit = defineEmits<{
  copy: [value: string];
  error: [];
}>();

const copied = ref(false);
let resetTimer: ReturnType<typeof setTimeout> | null = null;

const classes = computed(() => [
  "ae-btn",
  `ae-btn--${props.variant}`,
  props.size !== "md" ? `ae-btn--${props.size}` : undefined,
  props.iconOnly ? "ae-btn--icon" : undefined,
  "ae-copy",
]);

const ariaLabel = computed(() => {
  if (!props.iconOnly) {
    return undefined;
  }
  return copied.value ? props.copiedLabel : props.label;
});

function clearResetTimer(): void {
  if (resetTimer !== null) {
    clearTimeout(resetTimer);
    resetTimer = null;
  }
}

async function handleCopy(): Promise<void> {
  if (props.disabled) {
    return;
  }
  const text = typeof props.value === "function" ? props.value() : props.value;
  const ok = await copyToClipboard(text);
  if (!ok) {
    emit("error");
    return;
  }
  clearResetTimer();
  copied.value = true;
  emit("copy", text);
  resetTimer = setTimeout(() => {
    copied.value = false;
    resetTimer = null;
  }, props.timeout);
}

onBeforeUnmount(() => {
  clearResetTimer();
});
</script>

<template>
  <button
    type="button"
    :class="classes"
    :disabled="disabled"
    :data-copied="copied ? '' : undefined"
    :aria-label="ariaLabel"
    @click="handleCopy"
  >
    <span class="ae-copy__idle">
      <slot name="icon">
        <AeIcon :name="icon" />
      </slot>
      <template v-if="!iconOnly">
        <slot>{{ label }}</slot>
      </template>
    </span>
    <span class="ae-copy__done">
      <slot name="copied-icon">
        <AeIcon :name="copiedIcon" />
      </slot>
      <template v-if="!iconOnly">
        <slot name="copied">{{ copiedLabel }}</slot>
      </template>
    </span>
    <span class="ae-visually-hidden" aria-live="polite" aria-atomic="true">
      {{ copied ? announcement : "" }}
    </span>
  </button>
</template>
