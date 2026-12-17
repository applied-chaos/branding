<script setup lang="ts">
import {
  clampUploadProgress,
  formatFileSize,
  type AeUploadItem,
} from "@applied-entropy/core/media";
import AeIcon from "../AeIcon.vue";

export interface AeUploadListProps {
  items: readonly AeUploadItem[];
  showAdd?: boolean;
  addLabel?: string;
  label?: string;
}

withDefaults(defineProps<AeUploadListProps>(), {
  showAdd: false,
  addLabel: "Add files",
  label: "Uploads",
});

const emit = defineEmits<{
  retry: [item: AeUploadItem];
  cancel: [item: AeUploadItem];
  remove: [item: AeUploadItem];
  add: [];
}>();

function resolveStateText(item: AeUploadItem): string {
  if (item.message) {
    return item.message;
  }
  const sizeText = typeof item.size === "number" ? formatFileSize(item.size) : (item.size ?? "");
  if (item.state === "uploading") {
    const pct = clampUploadProgress(item.progress);
    return sizeText ? `${sizeText} · uploading ${pct}%` : `Uploading ${pct}%`;
  }
  if (item.state === "done") {
    return sizeText ? `${sizeText} · uploaded` : "Uploaded";
  }
  if (item.state === "pending") {
    return sizeText ? `${sizeText} · pending` : "Pending";
  }
  return "Upload failed";
}
</script>

<template>
  <ul class="ae-uploads" :aria-label="label">
    <li
      v-for="item in items"
      :key="item.id"
      class="ae-upload"
      :data-state="item.state"
      :data-upload-id="item.id"
    >
      <img v-if="item.thumb" class="ae-upload__thumb" :src="item.thumb" alt="" />
      <div class="ae-upload__meta">
        <span class="ae-upload__name">{{ item.name }}</span>
        <span class="ae-upload__state">{{ resolveStateText(item) }}</span>
        <span
          v-if="item.state === 'uploading'"
          class="ae-upload__bar"
          role="progressbar"
          :aria-label="`Uploading ${item.name}`"
          :aria-valuenow="clampUploadProgress(item.progress)"
          aria-valuemin="0"
          aria-valuemax="100"
        >
          <span :style="{ '--ae-progress': `${clampUploadProgress(item.progress)}%` }" />
        </span>

        <div class="ae-upload__actions">
          <button
            v-if="item.state === 'uploading' || item.state === 'pending'"
            class="ae-btn ae-btn--ghost ae-btn--sm"
            type="button"
            data-ae-upload-cancel
            @click="emit('cancel', item)"
          >
            Cancel
          </button>
          <button
            v-if="item.state === 'error'"
            class="ae-btn ae-btn--ghost ae-btn--sm"
            type="button"
            data-ae-upload-retry
            @click="emit('retry', item)"
          >
            Retry
          </button>
          <button
            v-if="item.state === 'done' || item.state === 'error'"
            class="ae-btn ae-btn--ghost ae-btn--sm"
            type="button"
            data-ae-upload-remove
            @click="emit('remove', item)"
          >
            Remove
          </button>
        </div>
      </div>
    </li>

    <li v-if="showAdd">
      <button class="ae-upload ae-upload--add" type="button" @click="emit('add')">
        <AeIcon name="plus" />
        {{ addLabel }}
      </button>
    </li>
  </ul>
</template>
