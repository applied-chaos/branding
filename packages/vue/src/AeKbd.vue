<script setup lang="ts">
import type { AeIconName } from "@applied-entropy/core";
import { computed } from "vue";

export interface AeKbdKeyObject {
  label: string;
  icon?: AeIconName;
}

export type AeKbdKey = string | AeKbdKeyObject;

export interface AeKbdProps {
  keys?: readonly AeKbdKey[];
  separator?: string;
}

const props = withDefaults(defineProps<AeKbdProps>(), {
  keys: undefined,
  separator: "+",
});

const normalizedKeys = computed(() =>
  props.keys?.map((entry) => (typeof entry === "string" ? { label: entry } : entry)),
);
</script>

<template>
  <kbd v-if="normalizedKeys && normalizedKeys.length > 0" class="ae-kbd-combo">
    <template v-for="(entry, index) in normalizedKeys" :key="`${entry.label}-${index}`">
      <template v-if="index > 0">{{ separator }}</template>
      <kbd>
        <template v-if="entry.icon">
          <i class="ae-i ae-i--sm" :class="`ae-i-${entry.icon}`" aria-hidden="true" />
          <span class="ae-visually-hidden">{{ entry.label }}</span>
        </template>
        <template v-else>{{ entry.label }}</template>
      </kbd>
    </template>
  </kbd>
  <kbd v-else class="ae-kbd"><slot /></kbd>
</template>
