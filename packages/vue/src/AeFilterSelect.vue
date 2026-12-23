<script setup lang="ts" generic="T extends string | number = string">
import {
  DEFAULT_FILTER_SEARCH_THRESHOLD,
  attachAnchorPositioning,
  computeGroupSelectionState,
  filterSelectableOptions,
  formatFilterSelectSummary,
  groupSelectableOptions,
  shouldShowFilterSearch,
  toggleFilterGroupSelection,
  toggleFilterSelection,
  type AeAnchorHandle,
  type AePlacement,
  type AeSelectableOption,
} from "@applied-entropy/core";
import {
  computed,
  onBeforeUnmount,
  onMounted,
  ref,
  useAttrs,
  useId,
  useTemplateRef,
  watch,
} from "vue";
import AeIcon from "./AeIcon.vue";
import { useFieldControl } from "./composables/useFieldContext.js";

export type AeFilterOption<T extends string | number = string> = AeSelectableOption<T>;

export interface AeFilterSelectProps<T extends string | number = string> {
  id?: string;
  label: string;
  options: readonly AeFilterOption<T>[];
  searchable?: boolean;
  searchThreshold?: number;
  anyLabel?: string;
  emptyText?: string;
  clearLabel?: string;
  disabled?: boolean;
  placement?: AePlacement;
  offset?: number;
  forceFallback?: boolean;
  ariaDescribedby?: string;
}

const props = withDefaults(defineProps<AeFilterSelectProps<T>>(), {
  id: undefined,
  searchable: undefined,
  searchThreshold: DEFAULT_FILTER_SEARCH_THRESHOLD,
  anyLabel: "Any",
  emptyText: "No matches",
  clearLabel: "Clear",
  disabled: undefined,
  placement: "bottom-start",
  offset: 6,
  forceFallback: false,
  ariaDescribedby: undefined,
});

const model = defineModel<T[]>({ default: () => [] });
const attrs = useAttrs();
const uid = useId();
const triggerRef = useTemplateRef<HTMLButtonElement>("triggerEl");
const popoverRef = useTemplateRef<HTMLElement>("popoverEl");
const query = ref("");
const open = ref(false);
let anchorHandle: AeAnchorHandle | null = null;

const control = useFieldControl({
  id: () => props.id,
  ariaDescribedby: () => props.ariaDescribedby ?? (attrs["aria-describedby"] as string | undefined),
  disabled: () => props.disabled,
});

const showSearch = computed(() =>
  shouldShowFilterSearch(props.options.length, props.searchable, props.searchThreshold),
);

const chosenSet = computed(() => new Set<T>(model.value));

const visibleOptions = computed(() => filterSelectableOptions(props.options, query.value));

const groups = computed(() => groupSelectableOptions(visibleOptions.value));

const summary = computed(() =>
  formatFilterSelectSummary(props.options, model.value, props.anyLabel),
);

const popoverClasses = computed(() => [
  "ae-popover",
  "ae-filter-select__popover",
  props.placement.startsWith("top") ? "ae-popover--top" : undefined,
  props.placement.endsWith("end") ? "ae-popover--end" : undefined,
]);

function toggleOption(value: T, checked: boolean): void {
  model.value = toggleFilterSelection(props.options, model.value, value, checked);
}

function toggleGroup(groupOptions: readonly AeFilterOption<T>[], checked: boolean): void {
  model.value = toggleFilterGroupSelection(props.options, model.value, groupOptions, checked);
}

function focusFirst(): void {
  popoverRef.value
    ?.querySelector<HTMLElement>(
      ".ae-filter-select__search input, .ae-filter-select__list input:not(:disabled)",
    )
    ?.focus();
}

function clearSelection(): void {
  model.value = [];
  focusFirst();
}

function attachAnchor(): void {
  anchorHandle?.destroy();
  anchorHandle = null;
  if (!triggerRef.value || !popoverRef.value) {
    return;
  }
  anchorHandle = attachAnchorPositioning(triggerRef.value, popoverRef.value, {
    placement: props.placement,
    offset: props.offset,
    forceFallback: props.forceFallback,
  });
}

function onToggle(event: Event): void {
  const nextOpen =
    "newState" in event
      ? (event as ToggleEvent).newState === "open"
      : Boolean(popoverRef.value?.matches(":popover-open"));
  open.value = nextOpen;
  if (nextOpen) {
    anchorHandle?.update({ placement: props.placement, offset: props.offset });
    focusFirst();
  } else {
    query.value = "";
  }
}

watch(
  () => [props.placement, props.offset, props.forceFallback] as const,
  () => {
    attachAnchor();
  },
);

onMounted(() => {
  attachAnchor();
});

onBeforeUnmount(() => {
  anchorHandle?.destroy();
  anchorHandle = null;
});
</script>

<template>
  <div class="ae-filter-select">
    <button
      :id="control.id.value"
      ref="triggerEl"
      class="ae-btn ae-btn--ghost ae-filter-select__trigger"
      type="button"
      :popovertarget="uid"
      data-ae-vue
      aria-haspopup="dialog"
      :aria-expanded="open ? 'true' : 'false'"
      :disabled="control.disabled.value || undefined"
      :aria-describedby="control.describedBy.value"
    >
      <span class="ae-filter-select__label">{{ label }}</span>
      <span v-if="!summary.showBadge" class="ae-filter-select__value">{{ summary.text }}</span>
      <template v-else>
        <span class="ae-badge ae-badge--count ae-badge--accent">{{ summary.count }}</span>
        <span class="ae-visually-hidden"> selected</span>
      </template>
      <AeIcon name="chevron-down" />
    </button>

    <div
      :id="uid"
      ref="popoverEl"
      :class="popoverClasses"
      popover="auto"
      role="dialog"
      :aria-label="`Filter by ${label.toLowerCase()}`"
      @toggle="onToggle"
    >
      <div v-if="showSearch" class="ae-input-group ae-filter-select__search">
        <AeIcon name="search" class="ae-input-group__icon" />
        <input
          v-model="query"
          class="ae-input"
          type="search"
          :aria-label="`Search ${label.toLowerCase()}`"
          placeholder="Search"
          autocomplete="off"
        />
      </div>

      <div class="ae-filter-select__list">
        <div
          v-for="group in groups"
          :key="group.name"
          class="ae-filter-select__group"
          role="group"
          :aria-label="group.name || undefined"
        >
          <label v-if="group.name" class="ae-check ae-filter-select__heading">
            <input
              v-if="group.options.length > 1"
              class="ae-filter-select__all"
              type="checkbox"
              :aria-label="`All ${group.name}`"
              :checked="computeGroupSelectionState(group.options, chosenSet).checked"
              :indeterminate="computeGroupSelectionState(group.options, chosenSet).indeterminate"
              @change="toggleGroup(group.options, ($event.target as HTMLInputElement).checked)"
            />
            <span>{{ group.name }}</span>
          </label>
          <label
            v-for="option in group.options"
            :key="String(option.value)"
            :class="[
              'ae-check',
              'ae-filter-select__option',
              { 'ae-filter-select__option--grouped': group.name },
            ]"
          >
            <input
              type="checkbox"
              :value="option.value"
              :checked="chosenSet.has(option.value)"
              :disabled="option.disabled || undefined"
              @change="toggleOption(option.value, ($event.target as HTMLInputElement).checked)"
            />
            <span class="ae-truncate" :title="option.label">{{ option.label }}</span>
            <span v-if="option.meta" class="ae-filter-select__meta">{{ option.meta }}</span>
          </label>
        </div>
        <p v-if="groups.length === 0" class="ae-filter-select__empty">{{ emptyText }}</p>
      </div>

      <div class="ae-filter-select__footer">
        <span class="ae-filter-select__count" aria-live="polite">{{ model.length }} selected</span>
        <button
          class="ae-btn ae-btn--quiet ae-btn--sm ae-filter-select__clear"
          type="button"
          :disabled="model.length === 0"
          @click="clearSelection"
        >
          {{ clearLabel }}
        </button>
      </div>
    </div>
  </div>
</template>
