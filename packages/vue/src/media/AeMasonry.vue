<script setup lang="ts">
export interface AeMasonryProps {
  as?: "div" | "ul";
}

withDefaults(defineProps<AeMasonryProps>(), {
  as: "div",
});
</script>

<template>
  <component :is="as" class="ae-masonry">
    <slot />
  </component>
</template>
