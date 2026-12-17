<script setup lang="ts">
export interface AeHowToStep {
  title: string;
  description?: string;
}

export interface AeHowToProps {
  steps?: readonly AeHowToStep[];
}

withDefaults(defineProps<AeHowToProps>(), {
  steps: () => [],
});
</script>

<template>
  <ol class="ae-howto">
    <slot>
      <li v-for="(step, idx) in steps" :key="idx">
        <h3>{{ step.title }}</h3>
        <p v-if="step.description">{{ step.description }}</p>
      </li>
    </slot>
  </ol>
</template>
