<script setup lang="ts">
import type { AeIconName } from "@applied-entropy/core";
import {
  formatFileSize,
  getAttachmentIcon,
  type AeAttachmentItem,
} from "@applied-entropy/core/media";
import AeIcon from "../AeIcon.vue";

export interface AeAttachmentListProps {
  items: readonly AeAttachmentItem[];
  label?: string;
}

withDefaults(defineProps<AeAttachmentListProps>(), {
  label: "Attachments",
});

const emit = defineEmits<{
  download: [item: AeAttachmentItem];
}>();

function resolveIcon(item: AeAttachmentItem): AeIconName {
  return item.icon ?? getAttachmentIcon(item.name);
}

function resolveMeta(item: AeAttachmentItem): string {
  const sizeText = typeof item.size === "number" ? formatFileSize(item.size) : (item.size ?? "");
  if (item.type && sizeText) {
    return `${item.type}, ${sizeText}`;
  }
  return item.type || sizeText;
}
</script>

<template>
  <ul class="ae-attachments" :aria-label="label">
    <li v-for="(item, idx) in items" :key="item.id ?? `${item.name}-${idx}`" class="ae-attachment">
      <span class="ae-attachment__icon">
        <AeIcon :name="resolveIcon(item)" />
      </span>
      <span class="ae-attachment__text">
        <span class="ae-attachment__name">{{ item.name }}</span>
        <span v-if="resolveMeta(item)" class="ae-attachment__size">{{ resolveMeta(item) }}</span>
      </span>
      <span v-if="$slots.actions || item.href" class="ae-attachment__actions">
        <slot name="actions" :item="item" :index="idx">
          <a
            v-if="item.href"
            class="ae-btn ae-btn--ghost ae-btn--icon ae-btn--sm"
            :href="item.href"
            :download="item.download === true ? '' : item.download || undefined"
            :aria-label="`Download ${item.name}`"
            @click="emit('download', item)"
          >
            <AeIcon name="download" />
          </a>
        </slot>
      </span>
    </li>
  </ul>
</template>
