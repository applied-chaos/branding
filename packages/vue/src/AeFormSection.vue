<script setup lang="ts">
import { computed, useId, useSlots } from "vue";

export interface AeFormSectionProps {
  title?: string;
  description?: string;
  headingLevel?: 2 | 3 | 4;
}

const props = withDefaults(defineProps<AeFormSectionProps>(), {
  title: undefined,
  description: undefined,
  headingLevel: 3,
});

const slots = useSlots();
const uid = useId();
const headingId = computed(() => `ae-form-section-${uid}`);
const headingTag = computed(() => `h${props.headingLevel}` as "h2" | "h3" | "h4");
const hasTitle = computed(() => Boolean(props.title) || Boolean(slots.title));
const hasDescription = computed(() => Boolean(props.description) || Boolean(slots.description));
</script>

<template>
  <section class="ae-form-section" :aria-labelledby="hasTitle ? headingId : undefined">
    <div class="ae-form-section__head">
      <component :is="headingTag" v-if="hasTitle" :id="headingId">
        <slot name="title">{{ title }}</slot>
      </component>
      <p v-if="hasDescription">
        <slot name="description">{{ description }}</slot>
      </p>
      <slot name="head-action" />
    </div>
    <div class="ae-form-section__body">
      <slot />
    </div>
  </section>
</template>
