<script setup lang="ts">
export interface Step {
  title: string; description?: string; state?: "complete" | "current" | "error" | "upcoming";
  /** Fill the description from the "description" slot, for markup such as code */
  richDescription?: boolean;
  /** Show the "action" slot under the description, such as a button */
  action?: boolean;
}
const prefix = { complete: "Complete", current: "Next", error: "Error", upcoming: "" };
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
        <span class="ae-steps__title"><span v-if="prefix[s.state ?? 'upcoming']" class="ae-visually-hidden">{{ prefix[s.state ?? "upcoming"] }}: </span>{{ s.title }}</span>
        <span v-if="s.description || s.richDescription" class="ae-steps__desc"><slot v-if="s.richDescription" name="description" :step="s" :index="i" /><template v-else>{{ s.description }}</template></span>
        <span v-if="s.action" class="ae-steps__action"><slot name="action" :step="s" :index="i" /></span>
      </span>
    </li>
  </ol>
</template>
