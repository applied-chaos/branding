<script setup lang="ts">
import {
  AE_BUILD_STATUS_LABELS,
  AE_BUILD_STATUS_TONES,
  computeBuildTotalDurationMs,
  formatBuildDuration,
  shouldAutoExpandBuildStep,
  type AeBuildStatus,
  type AeBuildStep,
} from "@applied-entropy/core/logs";
import { computed, reactive, watch } from "vue";

export interface AeBuildLogProps {
  title: string;
  subtitle?: string;
  headingTag?: "h2" | "h3" | "h4" | "h5" | "h6" | "p" | "div";
  status?: AeBuildStatus;
  branch?: string;
  commit?: string;
  durationMs?: number;
  durationLabel?: string;
  timestamp?: string;
  steps: readonly AeBuildStep[];
  autoExpandFailed?: boolean;
  showControls?: boolean;
  label?: string;
}

const props = withDefaults(defineProps<AeBuildLogProps>(), {
  subtitle: undefined,
  headingTag: "h3",
  status: undefined,
  branch: undefined,
  commit: undefined,
  durationMs: undefined,
  durationLabel: undefined,
  timestamp: undefined,
  autoExpandFailed: true,
  showControls: false,
  label: "Build output",
});

const emit = defineEmits<{
  toggle: [payload: { id: string; open: boolean }];
}>();

const openMap = reactive<Record<string, boolean>>({});

function syncInitialOpenState(): void {
  for (const step of props.steps) {
    if (openMap[step.id] === undefined) {
      openMap[step.id] = shouldAutoExpandBuildStep(step, props.autoExpandFailed);
    }
  }
}

syncInitialOpenState();

watch(
  () => props.steps,
  () => {
    syncInitialOpenState();
  },
);

const totalDurationText = computed(() => {
  if (props.durationLabel !== undefined) {
    return props.durationLabel;
  }
  const ms = props.durationMs ?? computeBuildTotalDurationMs(props.steps);
  return ms > 0 ? formatBuildDuration(ms) : "";
});

function statusBadgeClass(status: AeBuildStatus): string[] {
  const tone = AE_BUILD_STATUS_TONES[status];
  return ["ae-badge", tone !== "neutral" ? `ae-badge--${tone}` : ""].filter(Boolean);
}

function statusIconClass(status: AeBuildStatus): string {
  switch (status) {
    case "passed":
      return "ae-i-circle-check";
    case "failed":
      return "ae-i-circle-x";
    case "skipped":
      return "ae-i-minus";
    case "pending":
      return "ae-i-clock";
    case "running":
      return "ae-i-clock";
  }
}

function stepDurationText(step: AeBuildStep): string {
  if (step.durationLabel !== undefined) {
    return step.durationLabel;
  }
  return formatBuildDuration(step.durationMs, step.status);
}

function handleToggle(step: AeBuildStep, event: Event): void {
  const el = event.currentTarget as HTMLDetailsElement;
  openMap[step.id] = el.open;
  emit("toggle", { id: step.id, open: el.open });
}

function expandAll(): void {
  for (const step of props.steps) {
    openMap[step.id] = true;
  }
}

function collapseAll(): void {
  for (const step of props.steps) {
    openMap[step.id] = false;
  }
}

function expandFailed(): void {
  for (const step of props.steps) {
    if (shouldAutoExpandBuildStep({ status: step.status }, true)) {
      openMap[step.id] = true;
    }
  }
}

defineExpose({
  expandAll,
  collapseAll,
  expandFailed,
});
</script>

<template>
  <div class="ae-build-log" role="region" :aria-label="label">
    <div class="ae-build-log__head">
      <component :is="headingTag" class="ae-build-log__title">
        {{ title }}
        <span v-if="subtitle" class="ae-build-log__subtitle">{{ " " }}{{ subtitle }}</span>
      </component>

      <span v-if="status" :class="statusBadgeClass(status)">
        {{ AE_BUILD_STATUS_LABELS[status] }}
      </span>

      <div v-if="branch || commit || totalDurationText || timestamp" class="ae-build-log__meta">
        <span v-if="branch">{{ branch }}</span>
        <code v-if="commit">{{ commit }}</code>
        <span v-if="totalDurationText">{{ totalDurationText }}</span>
        <span v-if="timestamp">{{ timestamp }}</span>
      </div>

      <div v-if="showControls" class="ae-build-log__actions">
        <button class="ae-btn ae-btn--ghost ae-btn--sm" type="button" @click="expandAll">
          Expand all
        </button>
        <button class="ae-btn ae-btn--ghost ae-btn--sm" type="button" @click="collapseAll">
          Collapse all
        </button>
      </div>
    </div>

    <details
      v-for="step in steps"
      :key="step.id"
      class="ae-build-log__step"
      :data-status="step.status"
      :open="openMap[step.id] || undefined"
      @toggle="handleToggle(step, $event)"
    >
      <summary class="ae-build-log__summary">
        <i class="ae-i ae-i-chevron-right ae-build-log__chev" aria-hidden="true" />
        <span v-if="step.status === 'running'" class="ae-build-log__spin" aria-hidden="true" />
        <i
          v-else
          class="ae-i ae-build-log__state"
          :class="statusIconClass(step.status)"
          aria-hidden="true"
        />
        <span class="ae-build-log__name">{{ step.name }}</span>
        <span :class="[...statusBadgeClass(step.status), 'ae-build-log__badge']">
          {{ AE_BUILD_STATUS_LABELS[step.status] }}
        </span>
        <span class="ae-build-log__time">{{ stepDurationText(step) }}</span>
      </summary>

      <div
        v-if="step.lines && step.lines.length > 0"
        class="ae-build-log__out"
        role="log"
        tabindex="0"
      >
        <span
          v-for="(line, lineIndex) in step.lines"
          :key="lineIndex"
          class="ae-build-log__line"
          :data-type="line.type && line.type !== 'default' ? line.type : undefined"
          >{{ line.text }}</span
        >
      </div>
    </details>
  </div>
</template>
