<script setup lang="ts">
import {
  addMonths,
  attachAnchorPositioning,
  buildCalendarMonthGrid,
  formatDateRangeText,
  formatDisplayDate,
  formatFullDateLabel,
  formatMonthTitle,
  getDefaultLocale,
  getNextCalendarDate,
  getTodayIso,
  getWeekdayLabels,
  isDateInBounds,
  isIsoDate,
  normalizeDateRange,
  parseDateRangeText,
  parseDisplayDate,
  type AeAnchorHandle,
  type AeCalendarDay,
  type AeDateRange,
  type AeIsoDate,
  type AePlacement,
  type AeSize,
  type AeWeekStart,
} from "@applied-entropy/core";
import {
  computed,
  nextTick,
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

export type AeDatePickerModel = AeIsoDate | AeDateRange | null;

export interface AeDatePickerProps {
  id?: string;
  range?: boolean;
  inline?: boolean;
  min?: AeIsoDate;
  max?: AeIsoDate;
  today?: AeIsoDate;
  weekStartsOn?: AeWeekStart;
  locale?: string;
  size?: AeSize;
  placeholder?: string;
  triggerLabel?: string;
  name?: string;
  placement?: AePlacement;
  offset?: number;
  forceFallback?: boolean;
  disabled?: boolean;
  readonly?: boolean;
  required?: boolean;
  invalid?: boolean;
  ariaDescribedby?: string;
}

const props = withDefaults(defineProps<AeDatePickerProps>(), {
  id: undefined,
  range: false,
  inline: false,
  min: undefined,
  max: undefined,
  today: undefined,
  weekStartsOn: 1,
  locale: undefined,
  size: "md",
  placeholder: undefined,
  triggerLabel: undefined,
  name: undefined,
  placement: "bottom-start",
  offset: 6,
  forceFallback: false,
  disabled: undefined,
  readonly: false,
  required: undefined,
  invalid: undefined,
  ariaDescribedby: undefined,
});

const model = defineModel<AeDatePickerModel>({ default: null });
const attrs = useAttrs();
const uid = useId();
const inputRef = useTemplateRef<HTMLInputElement>("inputEl");
const triggerRef = useTemplateRef<HTMLButtonElement>("triggerEl");
const popoverRef = useTemplateRef<HTMLElement>("popoverEl");
const panelRef = useTemplateRef<HTMLElement>("panelEl");

const resolvedLocale = computed(() => props.locale ?? getDefaultLocale());
const resolvedToday = computed(() => props.today ?? getTodayIso());

const startDate = ref<AeIsoDate | null>(null);
const endDate = ref<AeIsoDate | null>(null);
const pickingEnd = ref(false);
const focusDate = ref<AeIsoDate>(resolvedToday.value);
const textValue = ref("");
const parseInvalid = ref(false);
const open = ref(false);
let anchorHandle: AeAnchorHandle | null = null;

const control = useFieldControl({
  id: () => props.id,
  ariaDescribedby: () => props.ariaDescribedby ?? (attrs["aria-describedby"] as string | undefined),
  invalid: () => props.invalid,
  disabled: () => props.disabled,
  required: () => props.required,
});

const popoverId = computed(() => `${control.id.value ?? uid}-popover`);
const resolvedTriggerLabel = computed(
  () => props.triggerLabel ?? (props.range ? "Choose dates" : "Choose date"),
);

function formatCurrent(): string {
  if (props.range) {
    return formatDateRangeText(
      { start: startDate.value, end: endDate.value },
      resolvedLocale.value,
    );
  }
  return startDate.value ? formatDisplayDate(startDate.value, resolvedLocale.value) : "";
}

watch(
  () => [model.value, props.range, resolvedLocale.value] as const,
  () => {
    if (props.range) {
      if (model.value && typeof model.value === "object") {
        const normalized = normalizeDateRange(model.value.start, model.value.end);
        startDate.value = normalized.start;
        endDate.value = normalized.end;
        if (normalized.start) {
          focusDate.value = normalized.start;
        }
      } else {
        startDate.value = null;
        endDate.value = null;
      }
    } else {
      startDate.value =
        typeof model.value === "string" && isIsoDate(model.value) ? model.value : null;
      endDate.value = null;
      if (startDate.value) {
        focusDate.value = startDate.value;
      }
    }
    textValue.value = formatCurrent();
    parseInvalid.value = false;
  },
  { immediate: true, deep: true },
);

const ariaInvalid = computed<"true" | undefined>(() =>
  control.invalid.value || parseInvalid.value ? "true" : undefined,
);

const rootClasses = computed(() => [
  "ae-date-picker",
  props.range ? "ae-date-picker--range" : undefined,
  props.inline ? "ae-date-picker--inline" : undefined,
]);

const inputClasses = computed(() => [
  "ae-input",
  props.size !== "md" ? `ae-input--${props.size}` : undefined,
]);

const popoverClasses = computed(() => [
  "ae-popover",
  "ae-date-picker__popover",
  props.placement.startsWith("top") ? "ae-popover--top" : undefined,
  props.placement.endsWith("end") ? "ae-popover--end" : undefined,
]);

const monthTitle = computed(() => formatMonthTitle(focusDate.value, resolvedLocale.value));

const weekdayHeaders = computed(() =>
  getWeekdayLabels(resolvedLocale.value, props.weekStartsOn, "short").map((label) =>
    [...label].slice(0, 2).join(""),
  ),
);

const weekRows = computed<AeCalendarDay[][]>(() => {
  const days = buildCalendarMonthGrid({
    focusDate: focusDate.value,
    today: resolvedToday.value,
    weekStartsOn: props.weekStartsOn,
    min: props.min,
    max: props.max,
    selected: props.range ? null : startDate.value,
    range: props.range ? { start: startDate.value, end: endDate.value } : null,
  });
  return Array.from({ length: 6 }, (_, w) => days.slice(w * 7, w * 7 + 7));
});

function focusActiveDay(): void {
  nextTick(() => {
    panelRef.value?.querySelector<HTMLButtonElement>('.ae-date-picker__day[tabindex="0"]')?.focus();
  });
}

function stepMonth(delta: number): void {
  focusDate.value = addMonths(focusDate.value, delta);
}

function selectDay(cell: AeCalendarDay): void {
  if (cell.isDisabled || control.disabled.value || props.readonly) {
    return;
  }
  focusDate.value = cell.date;
  if (props.range) {
    if (!pickingEnd.value) {
      startDate.value = cell.date;
      endDate.value = null;
      pickingEnd.value = true;
      focusActiveDay();
      return;
    }
    const normalized = normalizeDateRange(startDate.value, cell.date);
    startDate.value = normalized.start;
    endDate.value = normalized.end;
    pickingEnd.value = false;
    model.value = normalized;
  } else {
    startDate.value = cell.date;
    endDate.value = null;
    model.value = cell.date;
  }
  textValue.value = formatCurrent();
  parseInvalid.value = false;
  if (!props.inline && popoverRef.value?.matches(":popover-open")) {
    popoverRef.value.hidePopover();
    inputRef.value?.focus();
  } else {
    focusActiveDay();
  }
}

function onInput(event: Event): void {
  textValue.value = (event.target as HTMLInputElement).value;
}

function onChange(): void {
  const raw = textValue.value.trim();
  if (!raw) {
    startDate.value = null;
    endDate.value = null;
    parseInvalid.value = false;
    model.value = props.range ? { start: null, end: null } : null;
    return;
  }
  if (props.range) {
    const parsed = parseDateRangeText(raw);
    if (
      !parsed ||
      !parsed.start ||
      !parsed.end ||
      !isDateInBounds(parsed.start, props.min, props.max) ||
      !isDateInBounds(parsed.end, props.min, props.max)
    ) {
      parseInvalid.value = true;
      return;
    }
    startDate.value = parsed.start;
    endDate.value = parsed.end;
    focusDate.value = parsed.start;
    parseInvalid.value = false;
    textValue.value = formatCurrent();
    model.value = parsed;
    return;
  }
  const parsed = parseDisplayDate(raw);
  if (!parsed || !isDateInBounds(parsed, props.min, props.max)) {
    parseInvalid.value = true;
    return;
  }
  startDate.value = parsed;
  endDate.value = null;
  focusDate.value = parsed;
  parseInvalid.value = false;
  textValue.value = formatCurrent();
  model.value = parsed;
}

function onGridKeydown(event: KeyboardEvent, date: AeIsoDate): void {
  if (event.key === "Escape" && !props.inline && popoverRef.value?.matches(":popover-open")) {
    event.preventDefault();
    popoverRef.value.hidePopover();
    (triggerRef.value ?? inputRef.value)?.focus();
    return;
  }
  const next = getNextCalendarDate(date, event.key, {
    weekStartsOn: props.weekStartsOn,
    min: props.min,
    max: props.max,
  });
  if (!next) {
    return;
  }
  event.preventDefault();
  focusDate.value = next;
  focusActiveDay();
}

function attachAnchor(): void {
  anchorHandle?.destroy();
  anchorHandle = null;
  if (props.inline || !popoverRef.value) {
    return;
  }
  const anchor = triggerRef.value ?? inputRef.value;
  if (!anchor) {
    return;
  }
  anchorHandle = attachAnchorPositioning(anchor, popoverRef.value, {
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
    pickingEnd.value = false;
    anchorHandle?.update({ placement: props.placement, offset: props.offset });
    focusActiveDay();
  }
}

watch(
  () => [props.inline, props.placement, props.offset, props.forceFallback] as const,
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
  <div :class="rootClasses">
    <div class="ae-date-picker__field">
      <input
        :id="control.id.value"
        ref="inputEl"
        :class="inputClasses"
        type="text"
        :name="name"
        :value="textValue"
        :placeholder="placeholder"
        autocomplete="off"
        :disabled="control.disabled.value || undefined"
        :readonly="readonly || undefined"
        :required="control.required.value || undefined"
        :aria-invalid="ariaInvalid"
        :aria-describedby="control.describedBy.value"
        @input="onInput"
        @change="onChange"
      />
      <button
        v-if="!inline"
        ref="triggerEl"
        class="ae-btn ae-btn--quiet ae-btn--icon ae-btn--sm ae-date-picker__trigger"
        type="button"
        :popovertarget="popoverId"
        data-ae-vue
        :aria-expanded="open ? 'true' : 'false'"
        :aria-label="resolvedTriggerLabel"
        :disabled="control.disabled.value || readonly || undefined"
      >
        <AeIcon name="calendar" />
      </button>
    </div>

    <div v-if="inline" ref="panelEl" class="ae-date-picker__panel ae-date-picker__panel--inline">
      <div class="ae-date-picker__bar">
        <button
          class="ae-btn ae-btn--icon ae-btn--quiet ae-btn--sm"
          type="button"
          aria-label="Previous month"
          :disabled="control.disabled.value || undefined"
          @click="stepMonth(-1)"
        >
          <AeIcon name="chevron-left" />
        </button>
        <b class="ae-date-picker__title" aria-live="polite">{{ monthTitle }}</b>
        <button
          class="ae-btn ae-btn--icon ae-btn--quiet ae-btn--sm"
          type="button"
          aria-label="Next month"
          :disabled="control.disabled.value || undefined"
          @click="stepMonth(1)"
        >
          <AeIcon name="chevron-right" />
        </button>
      </div>
      <div class="ae-date-picker__grid" role="grid" :aria-label="monthTitle">
        <div class="ae-date-picker__row" role="row">
          <span
            v-for="(dow, idx) in weekdayHeaders"
            :key="idx"
            class="ae-date-picker__dow"
            role="columnheader"
          >
            {{ dow }}
          </span>
        </div>
        <div v-for="(row, rIdx) in weekRows" :key="rIdx" class="ae-date-picker__row" role="row">
          <button
            v-for="cell in row"
            :key="cell.date"
            class="ae-date-picker__day"
            type="button"
            role="gridcell"
            :data-date="cell.date"
            :tabindex="cell.date === focusDate ? 0 : -1"
            :disabled="cell.isDisabled || control.disabled.value || undefined"
            :data-outside="!cell.inMonth ? '' : undefined"
            :aria-current="cell.isToday ? 'date' : undefined"
            :data-in-range="cell.isInRange ? '' : undefined"
            :data-start="cell.isRangeStart ? '' : undefined"
            :data-end="cell.isRangeEnd ? '' : undefined"
            :aria-selected="cell.isSelected ? 'true' : undefined"
            :aria-label="formatFullDateLabel(cell.date, resolvedLocale)"
            @click="selectDay(cell)"
            @keydown="onGridKeydown($event, cell.date)"
          >
            {{ cell.day }}
          </button>
        </div>
      </div>
      <p v-if="range" class="ae-date-picker__hint">
        {{ pickingEnd ? "Choose the end date" : "Choose the start date" }}
      </p>
    </div>

    <div
      v-else
      :id="popoverId"
      ref="popoverEl"
      :class="popoverClasses"
      popover="auto"
      role="dialog"
      :aria-label="resolvedTriggerLabel"
      @toggle="onToggle"
    >
      <div ref="panelEl" class="ae-date-picker__panel">
        <div class="ae-date-picker__bar">
          <button
            class="ae-btn ae-btn--icon ae-btn--quiet ae-btn--sm"
            type="button"
            aria-label="Previous month"
            @click="stepMonth(-1)"
          >
            <AeIcon name="chevron-left" />
          </button>
          <b class="ae-date-picker__title" aria-live="polite">{{ monthTitle }}</b>
          <button
            class="ae-btn ae-btn--icon ae-btn--quiet ae-btn--sm"
            type="button"
            aria-label="Next month"
            @click="stepMonth(1)"
          >
            <AeIcon name="chevron-right" />
          </button>
        </div>
        <div class="ae-date-picker__grid" role="grid" :aria-label="monthTitle">
          <div class="ae-date-picker__row" role="row">
            <span
              v-for="(dow, idx) in weekdayHeaders"
              :key="idx"
              class="ae-date-picker__dow"
              role="columnheader"
            >
              {{ dow }}
            </span>
          </div>
          <div v-for="(row, rIdx) in weekRows" :key="rIdx" class="ae-date-picker__row" role="row">
            <button
              v-for="cell in row"
              :key="cell.date"
              class="ae-date-picker__day"
              type="button"
              role="gridcell"
              :data-date="cell.date"
              :tabindex="cell.date === focusDate ? 0 : -1"
              :disabled="cell.isDisabled || undefined"
              :data-outside="!cell.inMonth ? '' : undefined"
              :aria-current="cell.isToday ? 'date' : undefined"
              :data-in-range="cell.isInRange ? '' : undefined"
              :data-start="cell.isRangeStart ? '' : undefined"
              :data-end="cell.isRangeEnd ? '' : undefined"
              :aria-selected="cell.isSelected ? 'true' : undefined"
              :aria-label="formatFullDateLabel(cell.date, resolvedLocale)"
              @click="selectDay(cell)"
              @keydown="onGridKeydown($event, cell.date)"
            >
              {{ cell.day }}
            </button>
          </div>
        </div>
        <p v-if="range" class="ae-date-picker__hint">
          {{ pickingEnd ? "Choose the end date" : "Choose the start date" }}
        </p>
      </div>
    </div>
  </div>
</template>
