<script setup lang="ts">
export interface WizardStep {
  id: string;
  label: string;
  state: "complete" | "current" | "upcoming" | "error";
  /** Marker content in place of the number, an icon name such as "mail" */
  icon?: string;
  /** Makes the step an anchor to this address; otherwise only the current step is active */
  href?: string;
}
export interface WizardGroup { label: string; steps: WizardStep[] }

const props = defineProps<{ groups: WizardGroup[]; label?: string }>();
const emit = defineEmits<{ select: [id: string] }>();
// Icon steps carry no number, so they do not count.
const number = (gi: number, i: number) =>
  props.groups.slice(0, gi).reduce((n, g) => n + g.steps.filter((s) => !s.icon).length, 0) + props.groups[gi].steps.slice(0, i).filter((s) => !s.icon).length + 1;
// Plain clicks are handled by the app; modified clicks keep the browser's own behaviour.
const follow = (e: MouseEvent, id: string) => {
  if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  emit("select", id);
};
</script>

<template>
  <ol class="ae-wizard__rail" :aria-label="label ?? 'Progress'">
    <template v-for="(g, gi) in groups" :key="gi">
      <li class="ae-wizard__rail-label" aria-hidden="true">{{ g.label }}</li>
      <li v-for="(s, i) in g.steps" :key="s.id" class="ae-wizard__step" :data-state="s.state">
        <component
          :is="s.href ? 'a' : 'button'" class="ae-wizard__tab" :href="s.href" :type="s.href ? undefined : 'button'"
          :disabled="s.href || s.state === 'current' || s.state === 'error' ? undefined : true"
          :aria-current="s.state === 'current' || s.state === 'error' ? 'step' : undefined" @click="s.href && follow($event, s.id)"
        >
          <span class="ae-wizard__marker">
            <span class="ae-wizard__num"><i v-if="s.icon" :class="['ae-i', `ae-i-${s.icon}`]" aria-hidden="true"></i><template v-else>{{ number(gi, i) }}</template></span>
            <i :class="['ae-i', s.state === 'error' ? 'ae-i-alert-circle' : 'ae-i-check']" aria-hidden="true"></i>
          </span>
          <span class="ae-wizard__label"><span v-if="s.state === 'complete' || s.state === 'error'" class="ae-visually-hidden">{{ s.state === "error" ? "Needs attention" : "Done" }}: </span>{{ s.label }}</span>
        </component>
      </li>
    </template>
  </ol>
</template>
