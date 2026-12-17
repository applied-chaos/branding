<script setup lang="ts">
import {
  canJumpToWizardStep,
  resolveWizardStepState,
  type AeIconName,
} from "@applied-entropy/core";
import { computed, nextTick, reactive, ref, watch } from "vue";
import AeWizardRail, { type AeWizardGroup, type AeWizardStep } from "./AeWizardRail.vue";
import type { AeLinkLocation } from "./composables/useLinkComponent.js";

export interface AeWizardStepInput {
  id: string;
  label: string;
  icon?: AeIconName;
  href?: string;
  to?: AeLinkLocation;
}

export interface AeWizardGroupInput {
  label?: string;
  steps: AeWizardStepInput[];
}

export interface AeWizardProps {
  steps?: AeWizardStepInput[];
  groups?: AeWizardGroupInput[];
  page?: boolean;
  label?: string;
  railLabel?: string;
  backLabel?: string;
  nextLabel?: string;
  finalLabel?: string;
  validateStep?: (stepId: string, index: number) => boolean | Promise<boolean>;
}

const props = withDefaults(defineProps<AeWizardProps>(), {
  steps: () => [],
  groups: () => [],
  page: false,
  label: "Wizard",
  railLabel: "Progress",
  backLabel: "Back",
  nextLabel: "Next",
  finalLabel: "Finish",
  validateStep: undefined,
});

const emit = defineEmits<{
  step: [payload: { id: string; index: number }];
  complete: [];
  reset: [];
  error: [payload: { id: string; index: number }];
}>();

const currentStepModel = defineModel<string | undefined>("currentStep", { default: undefined });

const normalizedGroups = computed<AeWizardGroupInput[]>(() => {
  if (props.groups.length > 0) {
    return props.groups;
  }
  return props.steps.length > 0 ? [{ steps: props.steps }] : [];
});

const flatSteps = computed<AeWizardStepInput[]>(() =>
  normalizedGroups.value.flatMap((group) => group.steps),
);

const currentIndex = ref(0);
const reachedIndex = ref(0);
const isCompleted = ref(false);
const statusAnnouncement = ref("");
const doneSet = reactive(new Set<number>());
const failedSet = reactive(new Set<number>());
const formRef = ref<HTMLFormElement | null>(null);

watch(
  currentStepModel,
  (nextId) => {
    if (!nextId) {
      return;
    }
    const idx = flatSteps.value.findIndex((step) => step.id === nextId);
    if (idx >= 0 && idx !== currentIndex.value) {
      currentIndex.value = idx;
      reachedIndex.value = Math.max(reachedIndex.value, idx);
    }
  },
  { immediate: true },
);

const activeStep = computed(() => flatSteps.value[currentIndex.value]);
const isFirst = computed(() => currentIndex.value <= 0);
const isLast = computed(() => currentIndex.value >= flatSteps.value.length - 1);

const railGroups = computed<AeWizardGroup[]>(() => {
  let cursor = 0;
  return normalizedGroups.value.map((group) => ({
    label: group.label,
    steps: group.steps.map((step): AeWizardStep => {
      const idx = cursor++;
      const state = isCompleted.value
        ? "complete"
        : resolveWizardStepState(idx, {
            currentIndex: currentIndex.value,
            done: doneSet,
            failed: failedSet,
          });
      return {
        id: step.id,
        label: step.label,
        icon: step.icon,
        href: step.href,
        to: step.to,
        state,
        disabled: isCompleted.value || idx > reachedIndex.value,
      };
    }),
  }));
});

const stepCounterText = computed(() => {
  const total = flatSteps.value.length;
  if (total === 0) {
    return "";
  }
  const current = activeStep.value;
  return `Step ${currentIndex.value + 1} of ${total}${current ? `: ${current.label}` : ""}`;
});

async function focusActiveTitle(): Promise<void> {
  await nextTick();
  const title = formRef.value?.querySelector<HTMLElement>(
    ".ae-wizard__panel:not([hidden]) .ae-wizard__title",
  );
  title?.focus();
}

async function goTo(index: number): Promise<void> {
  if (flatSteps.value.length === 0) {
    return;
  }
  const clamped = Math.max(0, Math.min(index, flatSteps.value.length - 1));
  currentIndex.value = clamped;
  reachedIndex.value = Math.max(reachedIndex.value, clamped);
  const step = flatSteps.value[clamped]!;
  currentStepModel.value = step.id;
  statusAnnouncement.value = stepCounterText.value;
  emit("step", { id: step.id, index: clamped });
  await focusActiveTitle();
}

async function validateCurrent(): Promise<boolean> {
  const step = activeStep.value;
  if (!step) {
    return false;
  }
  const ok = props.validateStep ? await props.validateStep(step.id, currentIndex.value) : true;
  if (!ok) {
    failedSet.add(currentIndex.value);
    statusAnnouncement.value = `${step.label} needs attention before continuing.`;
    emit("error", { id: step.id, index: currentIndex.value });
    return false;
  }
  failedSet.delete(currentIndex.value);
  doneSet.add(currentIndex.value);
  return true;
}

async function next(): Promise<void> {
  const ok = await validateCurrent();
  if (!ok) {
    return;
  }
  if (!isLast.value) {
    await goTo(currentIndex.value + 1);
    return;
  }
  isCompleted.value = true;
  statusAnnouncement.value = "Wizard completed.";
  emit("complete");
  await focusActiveTitle();
}

async function back(): Promise<void> {
  if (!isFirst.value) {
    await goTo(currentIndex.value - 1);
  }
}

async function handleRailSelect(id: string): Promise<void> {
  const targetIndex = flatSteps.value.findIndex((step) => step.id === id);
  if (
    !canJumpToWizardStep(targetIndex, {
      currentIndex: currentIndex.value,
      reachedIndex: reachedIndex.value,
    })
  ) {
    return;
  }
  if (targetIndex > currentIndex.value) {
    const ok = await validateCurrent();
    if (!ok) {
      return;
    }
  }
  await goTo(targetIndex);
}

async function reset(): Promise<void> {
  doneSet.clear();
  failedSet.clear();
  reachedIndex.value = 0;
  isCompleted.value = false;
  emit("reset");
  await goTo(0);
}

defineExpose({
  next,
  back,
  goTo,
  reset,
});
</script>

<template>
  <form
    ref="formRef"
    :class="['ae-wizard', { 'ae-wizard--page': page }]"
    novalidate
    :aria-label="label"
    @submit.prevent="next"
  >
    <AeWizardRail :groups="railGroups" :label="railLabel" @select="handleRailSelect" />

    <div class="ae-wizard__main">
      <template v-for="(step, idx) in flatSteps" :key="step.id">
        <section class="ae-wizard__panel" :hidden="isCompleted || idx !== currentIndex">
          <slot :name="step.id" :step="step" :index="idx" :go-to="goTo" />
        </section>
      </template>

      <section v-if="$slots.success" class="ae-wizard__panel" :hidden="!isCompleted">
        <slot name="success" :reset="reset" />
      </section>
    </div>

    <footer class="ae-wizard__footer" :hidden="isCompleted">
      <span class="ae-wizard__count" aria-live="polite">
        {{ statusAnnouncement || stepCounterText }}
      </span>
      <button class="ae-btn ae-btn--ghost" type="button" :hidden="isFirst" @click="back">
        {{ backLabel }}
      </button>
      <button class="ae-btn ae-btn--primary" type="button" @click="next">
        {{ isLast ? finalLabel : nextLabel }}
      </button>
    </footer>
  </form>
</template>
