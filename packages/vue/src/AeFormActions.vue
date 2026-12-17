<script setup lang="ts">
import type { AeFormActionsAlign } from "@applied-entropy/core";
import { computed } from "vue";

export interface AeFormActionsProps {
  align?: AeFormActionsAlign;
}

const props = withDefaults(defineProps<AeFormActionsProps>(), {
  align: "start",
});

const classes = computed(() => [
  "ae-form-actions",
  props.align === "end" ? "ae-form-actions--end" : undefined,
  props.align === "between" ? "ae-form-actions--between" : undefined,
]);
</script>

<template>
  <div :class="classes">
    <slot />
  </div>
</template>
