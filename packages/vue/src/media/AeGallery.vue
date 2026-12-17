<script setup lang="ts">
import type { AeGalleryVariant } from "@applied-entropy/core/media";
import { computed } from "vue";

export interface AeGalleryProps {
  variant?: AeGalleryVariant;
  minWidth?: string;
  as?: "div" | "ul";
}

const props = withDefaults(defineProps<AeGalleryProps>(), {
  variant: "default",
  minWidth: undefined,
  as: "div",
});

const classes = computed(() => [
  "ae-gallery",
  props.variant === "lg" ? "ae-gallery--lg" : undefined,
  props.variant === "mixed" ? "ae-gallery--mixed" : undefined,
]);

const inlineStyle = computed(() =>
  props.minWidth ? { "--ae-gallery-min": props.minWidth } : undefined,
);
</script>

<template>
  <component :is="as" :class="classes" :style="inlineStyle">
    <slot />
  </component>
</template>
