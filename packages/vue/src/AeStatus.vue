<script setup lang="ts">
import { getStatusDefaultLabel, type AeStatusState } from "@applied-entropy/core";
import { computed } from "vue";

export interface AeStatusProps {
  status?: AeStatusState;
  label?: string;
}

const props = withDefaults(defineProps<AeStatusProps>(), {
  status: "unknown",
  label: undefined,
});

const classes = computed(() => ["ae-status", `ae-status--${props.status}`]);
const resolvedLabel = computed(() => props.label ?? getStatusDefaultLabel(props.status));
</script>

<template>
  <span :class="classes">
    <slot>{{ resolvedLabel }}</slot>
  </span>
</template>
