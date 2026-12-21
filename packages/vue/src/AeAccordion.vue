<script setup lang="ts">
import { getNextRovingIndex, isRovingKey } from "@applied-entropy/core";
import { computed, provide, ref, useId } from "vue";
import { AE_ACCORDION_KEY } from "./accordionContext.js";

export interface AeAccordionProps {
  plain?: boolean;
  exclusive?: boolean;
  name?: string;
}

const props = withDefaults(defineProps<AeAccordionProps>(), {
  plain: false,
  exclusive: false,
  name: undefined,
});

const rootEl = ref<HTMLElement | null>(null);
const fallbackName = `ae-accordion-${useId()}`;

const groupName = computed(() => {
  if (props.name) {
    return props.name;
  }
  return props.exclusive ? fallbackName : undefined;
});

provide(AE_ACCORDION_KEY, { groupName });

const classes = computed(() => ["ae-accordion", props.plain ? "ae-accordion--plain" : undefined]);

function handleKeydown(event: KeyboardEvent): void {
  if (!isRovingKey(event.key, "vertical") || !rootEl.value) {
    return;
  }
  const target = event.target;
  if (!(target instanceof HTMLElement)) {
    return;
  }
  const summary = target.closest<HTMLElement>("summary");
  if (!summary) {
    return;
  }
  const summaries = Array.from(rootEl.value.children)
    .filter((child): child is HTMLDetailsElement => child instanceof HTMLDetailsElement)
    .map((details) => details.querySelector<HTMLElement>(":scope > summary"))
    .filter((el): el is HTMLElement => el !== null);

  const currentIndex = summaries.indexOf(summary);
  if (currentIndex === -1) {
    return;
  }
  const nextIndex = getNextRovingIndex(currentIndex, summaries.length, event.key, {
    orientation: "vertical",
    loop: true,
  });
  if (nextIndex === null) {
    return;
  }
  event.preventDefault();
  summaries[nextIndex]?.focus();
}
</script>

<template>
  <div ref="rootEl" data-ae-vue :class="classes" @keydown="handleKeydown">
    <slot />
  </div>
</template>
