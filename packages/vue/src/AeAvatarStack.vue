<script setup lang="ts">
import type { AeAvatarSize, AeAvatarStatus } from "@applied-entropy/core";
import { computed } from "vue";
import AeAvatar from "./AeAvatar.vue";

export interface AeAvatarItem {
  name: string;
  src?: string;
  initials?: string;
  accent?: boolean;
  status?: AeAvatarStatus;
}

export interface AeAvatarStackProps {
  label?: string;
  size?: AeAvatarSize;
  items?: readonly AeAvatarItem[];
  max?: number;
  overflow?: number;
}

const props = withDefaults(defineProps<AeAvatarStackProps>(), {
  label: undefined,
  size: "md",
  items: undefined,
  max: 4,
  overflow: undefined,
});

const classes = computed(() => [
  "ae-avatar-stack",
  props.size !== "md" ? `ae-avatar--${props.size}` : undefined,
]);

const visibleItems = computed(() => {
  if (!props.items) {
    return [];
  }
  return props.items.slice(0, props.max);
});

const overflowCount = computed(() => {
  if (props.overflow !== undefined) {
    return props.overflow;
  }
  if (!props.items) {
    return 0;
  }
  return Math.max(0, props.items.length - props.max);
});
</script>

<template>
  <div :class="classes" role="group" :aria-label="label">
    <template v-if="items">
      <AeAvatar
        v-for="(item, index) in visibleItems"
        :key="`${item.name}-${index}`"
        :name="item.name"
        :src="item.src"
        :initials="item.initials"
        :accent="item.accent"
        :status="item.status"
      />
    </template>
    <slot v-else />
    <AeAvatar v-if="overflowCount > 0" :more="overflowCount" />
  </div>
</template>
