<script setup lang="ts">
export interface AeStackbarsRowProps {
  label: string;
}

defineProps<AeStackbarsRowProps>();
</script>

<template>
  <li>
    <span>{{ label }}</span>
    <slot />
    <span class="ae-stackbars__value ae-tabular">
      <slot name="value" />
    </span>
  </li>
</template>
