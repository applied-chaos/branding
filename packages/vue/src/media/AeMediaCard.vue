<script setup lang="ts">
export interface AeMediaCardProps {
  src: string;
  alt: string;
  title?: string;
  text?: string;
  headingTag?: "h2" | "h3" | "h4" | "p";
}

withDefaults(defineProps<AeMediaCardProps>(), {
  title: undefined,
  text: undefined,
  headingTag: "h3",
});
</script>

<template>
  <article class="ae-card ae-media-card">
    <slot name="media">
      <img class="ae-media-card__media" :src="src" :alt="alt" />
    </slot>
    <div class="ae-media-card__body">
      <component :is="headingTag" v-if="title" class="ae-media-card__title">{{ title }}</component>
      <p v-if="text" class="ae-media-card__text">{{ text }}</p>
      <slot />
    </div>
    <div v-if="$slots.footer" class="ae-card__footer">
      <slot name="footer" />
    </div>
  </article>
</template>
