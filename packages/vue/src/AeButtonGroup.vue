<script setup lang="ts">
export interface AeButtonGroupProps {
  label?: string;
}

withDefaults(defineProps<AeButtonGroupProps>(), {
  label: undefined,
});
</script>

<template>
  <div class="ae-btn-group" role="group" :aria-label="label">
    <slot />
  </div>
</template>
