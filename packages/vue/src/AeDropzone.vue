<script setup lang="ts">
import {
  formatDropzoneFileSize,
  getDefaultLocale,
  validateFiles,
  type AeIconName,
} from "@applied-entropy/core";
import { computed, ref, useAttrs, useId, useTemplateRef } from "vue";
import AeIcon from "./AeIcon.vue";
import { useFieldControl } from "./composables/useFieldContext.js";

export interface AeDropzoneProps {
  id?: string;
  title?: string;
  actionText?: string;
  hint?: string;
  icon?: AeIconName;
  accept?: string;
  multiple?: boolean;
  maxSize?: number | string;
  maxFiles?: number;
  name?: string;
  label?: string;
  disabled?: boolean;
  required?: boolean;
  invalid?: boolean;
  ariaDescribedby?: string;
}

const props = withDefaults(defineProps<AeDropzoneProps>(), {
  id: undefined,
  title: "Drop a file here or",
  actionText: "choose a file",
  hint: undefined,
  icon: "upload",
  accept: undefined,
  multiple: false,
  maxSize: undefined,
  maxFiles: undefined,
  name: undefined,
  label: undefined,
  disabled: undefined,
  required: undefined,
  invalid: undefined,
  ariaDescribedby: undefined,
});

const emit = defineEmits<{
  change: [files: File[]];
  error: [message: string];
}>();

const model = defineModel<File[]>({ default: () => [] });
const attrs = useAttrs();
const uid = useId();
const inputRef = useTemplateRef<HTMLInputElement>("inputEl");
const dragover = ref(false);
const localError = ref<string | null>(null);
let dragDepth = 0;

const control = useFieldControl({
  id: () => props.id,
  ariaDescribedby: () => props.ariaDescribedby ?? (attrs["aria-describedby"] as string | undefined),
  invalid: () => props.invalid,
  disabled: () => props.disabled,
  required: () => props.required,
});

const hintId = computed(() => `${control.id.value ?? uid}-dz-hint`);
const errorId = computed(() => `${control.id.value ?? uid}-dz-error`);

const isInvalid = computed(() => control.invalid.value || Boolean(localError.value));

const describedBy = computed(() => {
  const parts = [
    control.describedBy.value,
    props.hint ? hintId.value : undefined,
    localError.value ? errorId.value : undefined,
  ].filter(Boolean);
  return parts.length > 0 ? parts.join(" ") : undefined;
});

const statusText = computed(() => {
  if (localError.value || model.value.length === 0) {
    return "";
  }
  const locale = getDefaultLocale();
  return model.value
    .map((file) => `${file.name} (${formatDropzoneFileSize(file.size, locale)})`)
    .join(", ");
});

function hasFiles(event: DragEvent): boolean {
  return [...(event.dataTransfer?.types ?? [])].includes("Files");
}

function handleFiles(files: File[]): void {
  const result = validateFiles(files, {
    accept: props.accept,
    maxSize: props.maxSize,
    maxFiles: props.maxFiles,
  });
  if (!result.valid) {
    localError.value = result.error;
    model.value = [];
    if (inputRef.value) {
      inputRef.value.value = "";
    }
    if (result.error) {
      emit("error", result.error);
    }
    return;
  }
  localError.value = null;
  model.value = files;
  emit("change", files);
}

function onChange(event: Event): void {
  const fileList = (event.target as HTMLInputElement).files;
  handleFiles(fileList ? [...fileList] : []);
}

function onDragEnter(event: DragEvent): void {
  if (control.disabled.value || !hasFiles(event)) {
    return;
  }
  event.preventDefault();
  dragDepth += 1;
  dragover.value = true;
}

function onDragOver(event: DragEvent): void {
  if (control.disabled.value || !hasFiles(event)) {
    return;
  }
  event.preventDefault();
  dragover.value = true;
}

function onDragLeave(): void {
  dragDepth = Math.max(0, dragDepth - 1);
  if (dragDepth === 0) {
    dragover.value = false;
  }
}

function onDrop(event: DragEvent): void {
  dragDepth = 0;
  dragover.value = false;
  if (control.disabled.value || !hasFiles(event)) {
    return;
  }
  event.preventDefault();
  const dropped = event.dataTransfer?.files ? [...event.dataTransfer.files] : [];
  if (inputRef.value && event.dataTransfer?.files) {
    try {
      inputRef.value.files = event.dataTransfer.files;
    } catch {
      // Ignore readonly FileList environments; handleFiles updates model directly.
    }
  }
  handleFiles(dropped);
}

function clear(): void {
  localError.value = null;
  model.value = [];
  if (inputRef.value) {
    inputRef.value.value = "";
  }
  emit("change", []);
}

defineExpose({
  clear,
  inputRef,
});
</script>

<template>
  <label
    data-ae-vue
    class="ae-dropzone"
    :data-dragover="dragover ? '' : undefined"
    :aria-labelledby="control.labelId.value"
    :aria-label="control.labelId.value ? undefined : label"
    @dragenter="onDragEnter"
    @dragover="onDragOver"
    @dragleave="onDragLeave"
    @drop="onDrop"
  >
    <input
      :id="control.id.value"
      ref="inputEl"
      type="file"
      :name="name"
      :accept="accept"
      :multiple="multiple || undefined"
      :disabled="control.disabled.value || undefined"
      :required="control.required.value || undefined"
      :aria-invalid="isInvalid ? 'true' : undefined"
      :aria-describedby="describedBy"
      title=""
      @change="onChange"
    />
    <slot name="icon">
      <AeIcon :name="icon" class="ae-dropzone__icon" />
    </slot>
    <span class="ae-dropzone__title">
      <slot
        >{{ title }} <u v-if="actionText">{{ actionText }}</u></slot
      >
    </span>
    <span v-if="hint" :id="hintId" class="ae-dropzone__hint">{{ hint }}</span>
    <span class="ae-dropzone__status" aria-live="polite">{{ statusText }}</span>
    <span v-if="localError" :id="errorId" class="ae-error" role="alert">
      <AeIcon name="alert-circle" />{{ localError }}
    </span>
  </label>
</template>
