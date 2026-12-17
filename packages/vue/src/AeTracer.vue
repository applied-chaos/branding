<script setup lang="ts">
defineProps<{
  label: string;
}>();
</script>

<template>
  <span class="ae-tracer">{{ label }}</span>
</template>
