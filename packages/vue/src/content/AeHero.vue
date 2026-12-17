<script setup lang="ts">
import { computed, useSlots } from "vue";

export type AeHeroVariant = "default" | "flat" | "split";

export interface AeHeroProps {
  variant?: AeHeroVariant;
  title?: string;
  lead?: string;
  artUrl?: string;
  headingTag?: "h1" | "h2";
}

const props = withDefaults(defineProps<AeHeroProps>(), {
  variant: "default",
  title: undefined,
  lead: undefined,
  artUrl: undefined,
  headingTag: "h1",
});

const slots = useSlots();

const classes = computed(() => [
  "ae-hero",
  props.variant === "flat" ? "ae-hero--flat" : undefined,
  props.variant === "split" ? "ae-hero--split" : undefined,
]);

const heroStyle = computed(() =>
  props.artUrl && props.variant === "default"
    ? { "--ae-hero-art": `url("${props.artUrl.replaceAll('"', '\\"')}")` }
    : undefined,
);
</script>

<template>
  <section :class="classes" :style="heroStyle">
    <slot name="nav" />
    <div class="ae-container">
      <div class="ae-hero__body">
        <component :is="headingTag" v-if="title">{{ title }}</component>
        <p v-if="lead">{{ lead }}</p>
        <slot />
        <div v-if="slots.actions" class="ae-hero__actions">
          <slot name="actions" />
        </div>
      </div>
      <div v-if="slots.art" class="ae-hero__art">
        <slot name="art" />
      </div>
    </div>
  </section>
</template>
