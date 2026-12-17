<script setup lang="ts">
import type { AeIconName } from "@applied-entropy/core";
import { computed, inject } from "vue";
import AeIcon from "./AeIcon.vue";
import { AE_ACCORDION_KEY } from "./accordionContext.js";

export interface AeAccordionItemProps {
  title?: string;
  icon?: AeIconName;
  name?: string;
}

const props = withDefaults(defineProps<AeAccordionItemProps>(), {
  title: undefined,
  icon: undefined,
  name: undefined,
});

const emit = defineEmits<{
  toggle: [open: boolean];
}>();

const open = defineModel<boolean>("open", { default: false });

const accordion = inject(AE_ACCORDION_KEY, null);
const resolvedName = computed(() => props.name ?? accordion?.groupName.value);

function handleToggle(event: Event): void {
  const details = event.currentTarget;
  if (!(details instanceof HTMLDetailsElement)) {
    return;
  }
  if (open.value !== details.open) {
    open.value = details.open;
  }
  emit("toggle", details.open);
}
</script>

<template>
  <details :open="open" :name="resolvedName" @toggle="handleToggle">
    <summary>
      <slot name="icon">
        <AeIcon v-if="icon" :name="icon" class="ae-accordion__icon" />
      </slot>
      <slot name="summary">{{ title }}</slot>
      <AeIcon name="chevron-down" class="ae-accordion__chevron" />
    </summary>
    <div class="ae-accordion__body">
      <slot />
    </div>
  </details>
</template>
