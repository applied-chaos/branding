<script setup lang="ts">
import { computed, useSlots } from "vue";

export interface AeDividerProps {
  label?: string;
}

const props = withDefaults(defineProps<AeDividerProps>(), {
  label: undefined,
});

const slots = useSlots();
const hasLabel = computed(() => Boolean(props.label || slots.default));
</script>

<template>
  <div v-if="hasLabel" class="ae-divider ae-divider--label" role="separator">
    <span
      ><slot>{{ label }}</slot></span
    >
  </div>
  <hr v-else class="ae-divider" />
</template>
