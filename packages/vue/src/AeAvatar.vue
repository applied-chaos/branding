<script setup lang="ts">
import { getAvatarInitials, type AeAvatarSize, type AeAvatarStatus } from "@applied-entropy/core";
import { computed, ref, watch } from "vue";

export interface AeAvatarProps {
  name?: string;
  src?: string;
  alt?: string;
  initials?: string;
  size?: AeAvatarSize;
  accent?: boolean;
  more?: number | string;
  status?: AeAvatarStatus;
}

const props = withDefaults(defineProps<AeAvatarProps>(), {
  name: undefined,
  src: undefined,
  alt: undefined,
  initials: undefined,
  size: "md",
  accent: false,
  more: undefined,
  status: undefined,
});

const imgFailed = ref(false);

watch(
  () => props.src,
  () => {
    imgFailed.value = false;
  },
);

const isMore = computed(() => props.more !== undefined);
const showImage = computed(() => Boolean(props.src) && !imgFailed.value && !isMore.value);

const displayText = computed(() => {
  if (isMore.value) {
    return typeof props.more === "number" ? `+${props.more}` : props.more;
  }
  if (props.initials !== undefined) {
    return props.initials;
  }
  return props.name ? getAvatarInitials(props.name) : "";
});

const accessibleLabel = computed(() => {
  if (props.alt !== undefined) {
    return props.alt;
  }
  if (isMore.value) {
    const raw =
      typeof props.more === "number" ? String(props.more) : props.more?.replace(/^\+/, "");
    return `and ${raw} more`;
  }
  if (props.name && props.status) {
    return `${props.name}, ${props.status}`;
  }
  return props.name;
});

const classes = computed(() => [
  "ae-avatar",
  props.size !== "md" ? `ae-avatar--${props.size}` : undefined,
  props.accent ? "ae-avatar--accent" : undefined,
  isMore.value ? "ae-avatar--more" : undefined,
]);

const statusClass = computed(() =>
  props.status && props.status !== "offline" ? `ae-avatar__status--${props.status}` : undefined,
);
</script>

<template>
  <span :class="classes" role="img" :aria-label="accessibleLabel">
    <img v-if="showImage" :src="src" alt="" @error="imgFailed = true" />
    <slot v-else>{{ displayText }}</slot>
    <span v-if="status" class="ae-avatar__status" :class="statusClass" />
  </span>
</template>
