<script setup lang="ts">
export interface WizardStep {
  id: string;
  label: string;
  state: "complete" | "current" | "upcoming";
  /** Marker content in place of the number, an icon name such as "mail" */
  icon?: string;
  /** Clickable once complete; otherwise the tab is inert */
  link?: boolean;
}
export interface WizardGroup { label: string; steps: WizardStep[] }

const props = defineProps<{ groups: WizardGroup[]; label?: string }>();
const emit = defineEmits<{ select: [id: string] }>();
// Icon steps carry no number, so they do not count.
const number = (gi: number, i: number) =>
  props.groups.slice(0, gi).reduce((n, g) => n + g.steps.filter((s) => !s.icon).length, 0) + props.groups[gi].steps.slice(0, i).filter((s) => !s.icon).length + 1;
</script>

<template>
  <ol class="ae-wizard__rail" :aria-label="label ?? 'Progress'">
    <template v-for="(g, gi) in groups" :key="gi">
      <li class="ae-wizard__rail-label" aria-hidden="true">{{ g.label }}</li>
      <li v-for="(s, i) in g.steps" :key="s.id" class="ae-wizard__step" :data-state="s.state">
        <button
          class="ae-wizard__tab" type="button" :disabled="!s.link && s.state !== 'current'"
          :aria-current="s.state === 'current' ? 'step' : undefined" @click="s.link && emit('select', s.id)"
        >
          <span class="ae-wizard__marker">
            <span class="ae-wizard__num"><i v-if="s.icon" :class="['ae-i', `ae-i-${s.icon}`]" aria-hidden="true"></i><template v-else>{{ number(gi, i) }}</template></span>
            <i class="ae-i ae-i-check" aria-hidden="true"></i>
          </span>
          <span class="ae-wizard__label"><span v-if="s.state === 'complete'" class="ae-visually-hidden">Done: </span>{{ s.label }}</span>
        </button>
      </li>
    </template>
  </ol>
</template>
