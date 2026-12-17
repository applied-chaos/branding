<script setup lang="ts">
import type { AeIconName } from "@applied-entropy/core";
import { computed, ref, useSlots } from "vue";
import AeCopyButton from "./AeCopyButton.vue";
import AeIcon from "./AeIcon.vue";

export interface AeCodeBlockProps {
  code?: string;
  filename?: string;
  language?: string;
  icon?: AeIconName;
  wrap?: boolean;
  terminal?: boolean;
  copyable?: boolean;
  copyLabel?: string;
  copiedLabel?: string;
  copyTimeout?: number;
}

const props = withDefaults(defineProps<AeCodeBlockProps>(), {
  code: undefined,
  filename: undefined,
  language: undefined,
  icon: undefined,
  wrap: false,
  terminal: false,
  copyable: true,
  copyLabel: undefined,
  copiedLabel: "Copied",
  copyTimeout: undefined,
});

const emit = defineEmits<{
  copy: [value: string];
  copyError: [];
}>();

const slots = useSlots();
const codeEl = ref<HTMLElement | null>(null);

const hasHeader = computed(() => Boolean(props.filename || props.language || slots.header));
const resolvedIcon = computed<AeIconName>(
  () => props.icon ?? (props.terminal ? "terminal-2" : "file-text"),
);
const resolvedCopyLabel = computed(
  () => props.copyLabel ?? (props.filename ? `Copy ${props.filename}` : "Copy code"),
);

const classes = computed(() => [
  "ae-code",
  props.wrap ? "ae-code--wrap" : undefined,
  props.terminal ? "ae-code--terminal" : undefined,
]);

function readCopyValue(): string {
  if (props.code !== undefined) {
    return props.code;
  }
  return codeEl.value?.textContent ?? "";
}
</script>

<template>
  <figure :class="classes">
    <figcaption v-if="hasHeader" class="ae-code__head">
      <slot name="header">
        <AeIcon :name="resolvedIcon" size="sm" />
        <span class="ae-code__name">{{ filename ?? language }}</span>
        <span v-if="filename && language" class="ae-code__lang">{{ language }}</span>
      </slot>
      <AeCopyButton
        v-if="copyable"
        :value="readCopyValue"
        :label="resolvedCopyLabel"
        :copied-label="copiedLabel"
        :timeout="copyTimeout"
        variant="quiet"
        size="sm"
        icon-only
        class="ae-code__copy"
        @copy="emit('copy', $event)"
        @error="emit('copyError')"
      />
    </figcaption>
    <AeCopyButton
      v-else-if="copyable"
      :value="readCopyValue"
      :label="resolvedCopyLabel"
      :copied-label="copiedLabel"
      :timeout="copyTimeout"
      variant="quiet"
      size="sm"
      icon-only
      class="ae-code__copy"
      @copy="emit('copy', $event)"
      @error="emit('copyError')"
    />
    <pre tabindex="0"><code ref="codeEl"><slot>{{ code }}</slot></code></pre>
  </figure>
</template>
