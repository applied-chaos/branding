<script setup lang="ts">
import type { AeIconName, AeTone } from "@applied-entropy/core";
import { computed } from "vue";
import AeIcon from "./AeIcon.vue";

export type AeTimelineTone = AeTone | "accent";

export interface AeTimelineItemProps {
  title?: string;
  time?: string;
  datetime?: string;
  description?: string;
  icon?: AeIconName;
  tone?: AeTimelineTone;
}

const props = withDefaults(defineProps<AeTimelineItemProps>(), {
  title: undefined,
  time: undefined,
  datetime: undefined,
  description: undefined,
  icon: undefined,
  tone: "neutral",
});

const markerToneClass = computed(() => {
  if (props.tone === "info" || props.tone === "accent") {
    return "ae-timeline__marker--accent";
  }
  if (props.tone === "success") {
    return "ae-timeline__marker--success";
  }
  if (props.tone === "warning") {
    return "ae-timeline__marker--warning";
  }
  if (props.tone === "danger") {
    return "ae-timeline__marker--danger";
  }
  return undefined;
});
</script>

<template>
  <li>
    <span class="ae-timeline__marker" :class="markerToneClass">
      <slot name="marker">
        <AeIcon v-if="icon" :name="icon" />
      </slot>
    </span>
    <div class="ae-timeline__body">
      <div class="ae-timeline__head">
        <span class="ae-timeline__title">
          <slot name="title">{{ title }}</slot>
        </span>
        <time v-if="time || $slots.time" class="ae-timeline__time" :datetime="datetime">
          <slot name="time">{{ time }}</slot>
        </time>
      </div>
      <p v-if="description || $slots.default" class="ae-timeline__text">
        <slot>{{ description }}</slot>
      </p>
    </div>
  </li>
</template>
