<script setup lang="ts">
export interface AeSkipLinkProps {
  href?: string;
  label?: string;
}

withDefaults(defineProps<AeSkipLinkProps>(), {
  href: "#main",
  label: "Skip to content",
});
</script>

<template>
  <a class="ae-skip-link" :href="href">
    <slot>{{ label }}</slot>
  </a>
</template>
