<script setup lang="ts">
import {
  AE_LOG_LEVEL_LABELS,
  AE_LOG_LEVELS,
  filterLogEntries,
  isScrolledNearBottom,
  splitHighlightSegments,
  toggleLogLevel,
  type AeLogEntry,
  type AeLogLevel,
} from "@applied-entropy/core/logs";
import { computed, nextTick, onMounted, ref, watch } from "vue";

export interface AeLogViewerProps {
  entries: readonly AeLogEntry[];
  label?: string;
  compact?: boolean;
  showLineNumbers?: boolean;
  showTimestamps?: boolean;
  showSource?: boolean;
  showCounts?: boolean;
  showMatchCount?: boolean;
  emptyText?: string;
  searchPlaceholder?: string;
  height?: string;
  levels?: readonly AeLogLevel[];
}

const props = withDefaults(defineProps<AeLogViewerProps>(), {
  label: "Log viewer",
  compact: false,
  showLineNumbers: true,
  showTimestamps: true,
  showSource: true,
  showCounts: false,
  showMatchCount: true,
  emptyText: "No lines match the current filters.",
  searchPlaceholder: "Search logs",
  height: undefined,
  levels: () => [...AE_LOG_LEVELS],
});

const query = defineModel<string>("query", { default: "" });
const activeLevels = defineModel<AeLogLevel[]>("activeLevels", {
  default: () => [...AE_LOG_LEVELS],
});
const wrap = defineModel<boolean>("wrap", { default: false });
const follow = defineModel<boolean>("follow", { default: true });

const bodyRef = ref<HTMLElement | null>(null);
const hasUnseenLines = ref(false);

const activeLevelSet = computed<Set<AeLogLevel>>(() => new Set(activeLevels.value));

const filtered = computed(() =>
  filterLogEntries(props.entries, {
    levels: props.compact ? null : activeLevelSet.value,
    query: props.compact ? "" : query.value,
  }),
);

const rootClasses = computed(() => [
  "ae-log-viewer",
  props.compact ? "ae-log-viewer--compact" : undefined,
  !props.compact && !props.showLineNumbers ? "ae-log-viewer--no-numbers" : undefined,
  !props.compact && !props.showTimestamps ? "ae-log-viewer--no-time" : undefined,
  !props.compact && !props.showSource ? "ae-log-viewer--no-source" : undefined,
]);

const rootStyle = computed(() => (props.height ? { "--ae-log-height": props.height } : undefined));

function scrollToBottom(): void {
  const el = bodyRef.value;
  if (el) {
    el.scrollTop = el.scrollHeight;
  }
}

function handleToggleLevel(level: AeLogLevel): void {
  const next = toggleLogLevel(activeLevelSet.value, level);
  activeLevels.value = AE_LOG_LEVELS.filter((item) => next.has(item));
}

function handleToggleWrap(): void {
  wrap.value = !wrap.value;
}

function setFollowState(on: boolean): void {
  follow.value = on;
  if (on) {
    hasUnseenLines.value = false;
    void nextTick(() => scrollToBottom());
  }
}

function handleScroll(): void {
  const el = bodyRef.value;
  if (!el) {
    return;
  }
  const nearBottom = isScrolledNearBottom(el.scrollHeight, el.scrollTop, el.clientHeight);
  if (follow.value && !nearBottom) {
    follow.value = false;
  } else if (!follow.value && nearBottom) {
    follow.value = true;
    hasUnseenLines.value = false;
  }
}

function entryLineNumber(entry: AeLogEntry, index: number): number {
  return entry.lineNumber ?? index + 1;
}

function entryKey(entry: AeLogEntry, index: number): string | number {
  return entry.id ?? `${entryLineNumber(entry, index)}-${entry.timestamp ?? ""}-${index}`;
}

watch(
  () => filtered.value.matchCount,
  (nextCount, prevCount) => {
    if (follow.value) {
      void nextTick(() => scrollToBottom());
    } else if (nextCount > prevCount) {
      hasUnseenLines.value = true;
    }
  },
);

watch(
  () => follow.value,
  (on) => {
    if (on) {
      hasUnseenLines.value = false;
      void nextTick(() => scrollToBottom());
    }
  },
);

onMounted(() => {
  if (follow.value) {
    scrollToBottom();
  }
});

defineExpose({
  scrollToBottom,
});
</script>

<template>
  <div
    :class="rootClasses"
    :style="rootStyle"
    :data-wrap="wrap ? 'true' : 'false'"
    role="region"
    :aria-label="label"
  >
    <div v-if="!compact" class="ae-log-viewer__bar">
      <div class="ae-log-viewer__filters" role="group" aria-label="Levels">
        <button
          v-for="level in levels"
          :key="level"
          class="ae-log-viewer__chip"
          type="button"
          :data-level="level"
          :aria-pressed="activeLevelSet.has(level) ? 'true' : 'false'"
          @click="handleToggleLevel(level)"
        >
          {{ AE_LOG_LEVEL_LABELS[level] }}
          <span v-if="showCounts" class="ae-log-viewer__chip-count">
            {{ filtered.levelCounts[level] }}
          </span>
        </button>
      </div>

      <span v-if="showMatchCount" class="ae-log-viewer__count" aria-live="polite">
        {{ filtered.matchCount }} / {{ filtered.totalCount }}
      </span>

      <input
        v-model="query"
        class="ae-input ae-input--sm ae-log-viewer__search"
        type="search"
        :placeholder="searchPlaceholder"
        aria-label="Search logs"
      />

      <div class="ae-log-viewer__tools">
        <button
          class="ae-btn ae-btn--ghost ae-btn--sm"
          type="button"
          :aria-pressed="wrap ? 'true' : 'false'"
          @click="handleToggleWrap"
        >
          Wrap
        </button>
        <button
          class="ae-btn ae-btn--ghost ae-btn--sm"
          type="button"
          :aria-pressed="follow ? 'true' : 'false'"
          @click="setFollowState(!follow)"
        >
          <i class="ae-i ae-i-arrow-down" aria-hidden="true" />Follow
        </button>
      </div>
    </div>

    <div
      ref="bodyRef"
      class="ae-log-viewer__body"
      tabindex="0"
      role="log"
      aria-label="Log lines"
      @scroll.passive="handleScroll"
    >
      <div
        v-for="(entry, index) in filtered.entries"
        :key="entryKey(entry, index)"
        class="ae-log-viewer__line"
        :data-level="entry.level"
        :data-n="entryLineNumber(entry, index)"
      >
        <span class="ae-log-viewer__time">{{ entry.timestamp ?? "" }}</span>
        <span class="ae-log-viewer__level">{{ entry.level }}</span>
        <span class="ae-log-viewer__src">{{ entry.source ?? "" }}</span>
        <span class="ae-log-viewer__msg">
          <template
            v-for="(segment, segIndex) in splitHighlightSegments(entry.message, filtered.query)"
            :key="segIndex"
          >
            <mark v-if="segment.match">{{ segment.text }}</mark>
            <template v-else>{{ segment.text }}</template>
          </template>
        </span>
      </div>

      <div v-if="filtered.matchCount === 0 && filtered.totalCount > 0" class="ae-log-viewer__empty">
        {{ emptyText }}
      </div>
    </div>

    <button
      class="ae-log-viewer__new"
      type="button"
      :hidden="!hasUnseenLines"
      @click="setFollowState(true)"
    >
      <i class="ae-i ae-i-arrow-down" aria-hidden="true" />New lines
    </button>
  </div>
</template>
