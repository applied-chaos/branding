<script setup lang="ts">
import { computed } from "vue";

export interface AeSectionProps {
  sunken?: boolean;
  contained?: boolean;
  as?: string;
}

const props = withDefaults(defineProps<AeSectionProps>(), {
  sunken: false,
  contained: false,
  as: "section",
});

const classes = computed(() => ["ae-section", props.sunken ? "ae-section--sunken" : undefined]);
</script>

<template>
  <component :is="as" :class="classes">
    <div v-if="contained" class="ae-container">
      <slot />
    </div>
    <slot v-else />
  </component>
</template>
