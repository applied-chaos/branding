<script setup lang="ts">
import { addTagValue, addTagsBatch, splitTagPaste } from "@applied-entropy/core";
import { computed, ref, useAttrs, useId, useTemplateRef } from "vue";
import AeIcon from "./AeIcon.vue";
import { useFieldControl } from "./composables/useFieldContext.js";

export interface AeTagsInputProps {
  id?: string;
  name?: string;
  placeholder?: string;
  maxTags?: number;
  maxLength?: number;
  allowDuplicates?: boolean;
  disabled?: boolean;
  required?: boolean;
  invalid?: boolean;
  ariaDescribedby?: string;
}

const props = withDefaults(defineProps<AeTagsInputProps>(), {
  id: undefined,
  name: undefined,
  placeholder: undefined,
  maxTags: undefined,
  maxLength: undefined,
  allowDuplicates: false,
  disabled: undefined,
  required: undefined,
  invalid: undefined,
  ariaDescribedby: undefined,
});

const emit = defineEmits<{
  error: [message: string];
}>();

const model = defineModel<string[]>({ default: () => [] });
const attrs = useAttrs();
const uid = useId();
const inputRef = useTemplateRef<HTMLInputElement>("fieldEl");
const draft = ref("");
const localError = ref<string | null>(null);
const liveMessage = ref("");

const control = useFieldControl({
  id: () => props.id,
  ariaDescribedby: () => props.ariaDescribedby ?? (attrs["aria-describedby"] as string | undefined),
  invalid: () => props.invalid,
  disabled: () => props.disabled,
  required: () => props.required,
});

const errorId = computed(() => `${control.id.value ?? uid}-tags-error`);

const describedBy = computed(() => {
  const parts = [control.describedBy.value, localError.value ? errorId.value : undefined].filter(
    Boolean,
  );
  return parts.length > 0 ? parts.join(" ") : undefined;
});

const isInvalid = computed(() => control.invalid.value || Boolean(localError.value));

function commitSingle(raw: string): boolean {
  localError.value = null;
  const result = addTagValue(model.value, raw, {
    maxTags: props.maxTags,
    maxLength: props.maxLength,
    allowDuplicates: props.allowDuplicates,
  });
  if (result.error) {
    localError.value = result.error;
    emit("error", result.error);
    return false;
  }
  if (result.added.length > 0) {
    model.value = result.tags;
    liveMessage.value = `${result.added[0]} added`;
    return true;
  }
  return false;
}

function removeAt(index: number): void {
  if (control.disabled.value) {
    return;
  }
  const removed = model.value[index];
  if (removed === undefined) {
    return;
  }
  localError.value = null;
  model.value = model.value.filter((_, i) => i !== index);
  liveMessage.value = `${removed} removed`;
  inputRef.value?.focus();
}

function onKeydown(event: KeyboardEvent): void {
  if (control.disabled.value) {
    return;
  }
  if (event.key === "Enter" || event.key === ",") {
    event.preventDefault();
    const added = commitSingle(draft.value);
    if (added || !localError.value) {
      draft.value = "";
    }
  } else if (event.key === "Backspace" && !draft.value && model.value.length > 0) {
    removeAt(model.value.length - 1);
  }
}

function onInput(event: Event): void {
  draft.value = (event.target as HTMLInputElement).value;
  if (localError.value) {
    localError.value = null;
  }
}

function onPaste(event: ClipboardEvent): void {
  if (control.disabled.value) {
    return;
  }
  const raw = event.clipboardData?.getData("text") ?? "";
  if (!/[,\r\n]/.test(raw)) {
    return;
  }
  event.preventDefault();
  localError.value = null;
  const result = addTagsBatch(model.value, splitTagPaste(raw), {
    maxTags: props.maxTags,
    maxLength: props.maxLength,
    allowDuplicates: props.allowDuplicates,
  });
  if (result.added.length > 0) {
    model.value = result.tags;
    liveMessage.value = `${result.added.join(", ")} added`;
  }
  if (result.error) {
    localError.value = result.error;
    emit("error", result.error);
  }
}

function focusField(event: MouseEvent): void {
  if (event.target === event.currentTarget && !control.disabled.value) {
    inputRef.value?.focus();
  }
}
</script>

<template>
  <div>
    <div class="ae-tags-input" :data-invalid="isInvalid ? '' : undefined" @click="focusField">
      <span
        v-for="(tag, idx) in model"
        :key="`${tag}-${idx}`"
        class="ae-tag"
        :data-value="tag"
        :title="tag"
      >
        <span class="ae-tag__text">{{ tag }}</span>
        <button
          class="ae-tag__remove"
          type="button"
          :disabled="control.disabled.value || undefined"
          :aria-label="`Remove ${tag}`"
          @click="removeAt(idx)"
        >
          <AeIcon name="x" />
        </button>
        <input v-if="name" type="hidden" :name="name" :value="tag" />
      </span>
      <input
        :id="control.id.value"
        ref="fieldEl"
        class="ae-tags-input__field"
        type="text"
        :value="draft"
        :placeholder="placeholder"
        :disabled="control.disabled.value || undefined"
        :required="(control.required.value && model.length === 0) || undefined"
        :aria-invalid="isInvalid ? 'true' : undefined"
        :aria-describedby="describedBy"
        autocomplete="off"
        @input="onInput"
        @keydown="onKeydown"
        @paste="onPaste"
      />
      <span class="ae-visually-hidden ae-tags-input__live" aria-live="polite">{{
        liveMessage
      }}</span>
    </div>
    <p v-if="localError" :id="errorId" class="ae-error ae-tags-input__error" role="alert">
      <AeIcon name="alert-circle" />{{ localError }}
    </p>
  </div>
</template>
