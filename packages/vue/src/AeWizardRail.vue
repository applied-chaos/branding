<script setup lang="ts">
import {
  computeWizardStepNumbers,
  getWizardStepStatusPrefix,
  type AeIconName,
  type AeStepState,
} from "@applied-entropy/core";
import { computed } from "vue";
import AeIcon from "./AeIcon.vue";
import {
  resolveLinkTarget,
  useLinkComponent,
  type AeLinkLocation,
} from "./composables/useLinkComponent.js";

export interface AeWizardStep {
  id: string;
  label: string;
  state: AeStepState;
  icon?: AeIconName;
  href?: string;
  to?: AeLinkLocation;
  disabled?: boolean;
}

export interface AeWizardGroup {
  label?: string;
  steps: AeWizardStep[];
}

export interface AeWizardRailProps {
  groups: AeWizardGroup[];
  label?: string;
}

const props = withDefaults(defineProps<AeWizardRailProps>(), {
  label: "Progress",
});

const emit = defineEmits<{
  select: [id: string];
}>();

const linkComponent = useLinkComponent();
const stepNumbers = computed(() => computeWizardStepNumbers(props.groups));

function isInteractiveLink(step: AeWizardStep): boolean {
  return step.to !== undefined || step.href !== undefined;
}

function isStepDisabled(step: AeWizardStep): boolean {
  if (step.disabled !== undefined) {
    return step.disabled;
  }
  if (isInteractiveLink(step)) {
    return false;
  }
  return step.state !== "current" && step.state !== "error";
}

function resolveStepControl(step: AeWizardStep) {
  if (isInteractiveLink(step)) {
    return resolveLinkTarget(
      linkComponent.value,
      { to: step.to, href: step.href, disabled: step.disabled },
      "a",
    );
  }
  return {
    component: "button",
    attrs: {
      type: "button",
      disabled: isStepDisabled(step) ? true : undefined,
    },
  };
}

function isModifiedClick(event: MouseEvent): boolean {
  return event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
}

function handleClick(event: MouseEvent, step: AeWizardStep): void {
  if (isStepDisabled(step)) {
    event.preventDefault();
    return;
  }
  if (isInteractiveLink(step)) {
    if (isModifiedClick(event)) {
      return;
    }
    event.preventDefault();
  }
  emit("select", step.id);
}
</script>

<template>
  <ol class="ae-wizard__rail" :aria-label="label">
    <template v-for="(group, gIdx) in groups" :key="group.label ?? gIdx">
      <li v-if="group.label" class="ae-wizard__rail-label" aria-hidden="true">
        {{ group.label }}
      </li>
      <li
        v-for="step in group.steps"
        :key="step.id"
        class="ae-wizard__step"
        :data-state="step.state"
      >
        <component
          :is="resolveStepControl(step).component"
          class="ae-wizard__tab"
          v-bind="resolveStepControl(step).attrs"
          :aria-current="step.state === 'current' || step.state === 'error' ? 'step' : undefined"
          @click="handleClick($event, step)"
        >
          <span class="ae-wizard__marker">
            <span class="ae-wizard__num">
              <AeIcon v-if="step.icon" :name="step.icon" />
              <template v-else>{{ stepNumbers.get(step.id) }}</template>
            </span>
            <AeIcon :name="step.state === 'error' ? 'alert-circle' : 'check'" />
          </span>
          <span class="ae-wizard__label">
            <span v-if="getWizardStepStatusPrefix(step.state)" class="ae-visually-hidden">
              {{ getWizardStepStatusPrefix(step.state) }}:{{ " " }}
            </span>
            {{ step.label }}
          </span>
        </component>
      </li>
    </template>
  </ol>
</template>
