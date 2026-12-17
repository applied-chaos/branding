<script setup lang="ts">
import type { AePictureSpan } from "@applied-entropy/core/media";
import { computed } from "vue";

export interface AePictureProps {
  src: string;
  alt: string;
  title?: string;
  caption?: string;
  label?: string;
  span?: AePictureSpan;
  ratio?: string;
  href?: string;
  interactive?: boolean;
  loading?: "lazy" | "eager";
}

const props = withDefaults(defineProps<AePictureProps>(), {
  title: undefined,
  caption: undefined,
  label: undefined,
  span: "default",
  ratio: undefined,
  href: undefined,
  interactive: false,
  loading: "lazy",
});

const emit = defineEmits<{
  open: [event: MouseEvent];
}>();

const classes = computed(() => [
  "ae-picture",
  props.span === "wide" ? "ae-picture--wide" : undefined,
  props.span === "tall" ? "ae-picture--tall" : undefined,
]);

const inlineStyle = computed(() =>
  props.ratio ? { "--ae-picture-ratio": props.ratio } : undefined,
);

const mediaTag = computed(() => {
  if (props.href) {
    return "a";
  }
  return props.interactive ? "button" : "span";
});

function handleMediaClick(event: MouseEvent): void {
  if (props.href || props.interactive) {
    emit("open", event);
  }
}
</script>

<template>
  <figure :class="classes" :style="inlineStyle">
    <component
      :is="mediaTag"
      class="ae-picture__media"
      :href="href"
      :type="mediaTag === 'button' ? 'button' : undefined"
      @click="handleMediaClick"
    >
      <img :src="src" :alt="alt" :loading="loading" />
      <span v-if="label" class="ae-picture__label">{{ label }}</span>
    </component>

    <div v-if="$slots.actions" class="ae-picture__actions">
      <slot name="actions" />
    </div>

    <figcaption v-if="$slots.caption || title || caption" class="ae-picture__caption">
      <slot name="caption">
        <strong v-if="title">{{ title }}</strong>
        <template v-if="caption">{{ caption }}</template>
      </slot>
    </figcaption>
  </figure>
</template>
