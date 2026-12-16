<script setup lang="ts">
export interface Step { title: string; description?: string; state?: "complete" | "current" | "error" | "upcoming" }
defineProps<{ steps: Step[]; label: string; vertical?: boolean }>();
</script>

<template>
  <ol :class="['ae-steps', { 'ae-steps--vertical': vertical }]" :aria-label="label">
    <li
      v-for="(s, i) in steps" :key="i"
      :class="['ae-steps__item', { 'ae-steps__item--complete': s.state === 'complete', 'ae-steps__item--error': s.state === 'error' }]"
      :aria-current="s.state === 'current' ? 'step' : undefined"
    >
      <span class="ae-steps__marker" aria-hidden="true">
        <i v-if="s.state === 'complete'" class="ae-i ae-i-check ae-i--sm" aria-hidden="true"></i>
        <i v-else-if="s.state === 'error'" class="ae-i ae-i-x ae-i--sm" aria-hidden="true"></i>
        <template v-else>{{ i + 1 }}</template>
      </span>
      <span class="ae-steps__text">
        <span class="ae-steps__title"><span v-if="s.state === 'complete' || s.state === 'error'" class="ae-visually-hidden">{{ s.state === "error" ? "Error" : "Complete" }}: </span>{{ s.title }}</span>
        <span v-if="s.description" class="ae-steps__desc">{{ s.description }}</span>
      </span>
    </li>
  </ol>
</template>
