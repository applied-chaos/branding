<script setup lang="ts">
import { getStepStatusPrefix, type AeStepState } from "@applied-entropy/core";
import AeIcon from "./AeIcon.vue";

export interface AeStep {
  title: string;
  description?: string;
  state?: AeStepState;
  richDescription?: boolean;
  action?: boolean;
}

export interface AeStepsProps {
  steps: AeStep[];
  label: string;
  vertical?: boolean;
}

withDefaults(defineProps<AeStepsProps>(), {
  vertical: false,
});
</script>

<template>
  <ol :class="['ae-steps', { 'ae-steps--vertical': vertical }]" :aria-label="label">
    <li
      v-for="(step, index) in steps"
      :key="index"
      :class="[
        'ae-steps__item',
        {
          'ae-steps__item--complete': step.state === 'complete',
          'ae-steps__item--error': step.state === 'error',
        },
      ]"
      :aria-current="step.state === 'current' ? 'step' : undefined"
    >
      <span class="ae-steps__marker" aria-hidden="true">
        <AeIcon v-if="step.state === 'complete'" name="check" size="sm" />
        <AeIcon v-else-if="step.state === 'error'" name="x" size="sm" />
        <template v-else>{{ index + 1 }}</template>
      </span>
      <span class="ae-steps__text">
        <span class="ae-steps__title">
          <span v-if="getStepStatusPrefix(step.state)" class="ae-visually-hidden">
            {{ getStepStatusPrefix(step.state) }}:{{ " " }}
          </span>
          {{ step.title }}
        </span>
        <span v-if="step.description || step.richDescription" class="ae-steps__desc">
          <slot v-if="step.richDescription" name="description" :step="step" :index="index" />
          <template v-else>{{ step.description }}</template>
        </span>
        <span v-if="step.action" class="ae-steps__action">
          <slot name="actions" :step="step" :index="index">
            <slot name="action" :step="step" :index="index" />
          </slot>
        </span>
      </span>
    </li>
  </ol>
</template>
