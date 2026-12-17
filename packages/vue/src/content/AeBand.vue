<script setup lang="ts">
import { computed } from "vue";

export type AeBandTone = "default" | "ink";

export interface AeBandProps {
  tone?: AeBandTone;
  cta?: boolean;
  title?: string;
  headingTag?: "h2" | "h3";
  contained?: boolean;
  as?: string;
}

const props = withDefaults(defineProps<AeBandProps>(), {
  tone: "ink",
  cta: false,
  title: undefined,
  headingTag: "h2",
  contained: true,
  as: "section",
});

const classes = computed(() => [
  "ae-band",
  props.tone === "ink" ? "ae-band--ink" : undefined,
  "ae-section",
]);
</script>

<template>
  <component :is="as" :class="classes">
    <div v-if="contained" class="ae-container">
      <div v-if="cta" class="ae-cta">
        <component :is="headingTag" v-if="title">{{ title }}</component>
        <slot />
      </div>
      <template v-else>
        <component :is="headingTag" v-if="title">{{ title }}</component>
        <slot />
      </template>
    </div>
    <template v-else>
      <div v-if="cta" class="ae-cta">
        <component :is="headingTag" v-if="title">{{ title }}</component>
        <slot />
      </div>
      <template v-else>
        <component :is="headingTag" v-if="title">{{ title }}</component>
        <slot />
      </template>
    </template>
  </component>
</template>
