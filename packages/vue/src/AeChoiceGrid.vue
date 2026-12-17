<script setup lang="ts">
export interface AeChoiceGridProps {
  as?: "div" | "fieldset";
}

withDefaults(defineProps<AeChoiceGridProps>(), {
  as: "div",
});
</script>

<template>
  <component :is="as" class="ae-choice-grid">
    <slot />
  </component>
</template>
