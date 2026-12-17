<script setup lang="ts">
import {
  getDefaultLocale,
  getNextCalendarDate,
  getTodayIso,
  isIsoDate,
  type AeIsoDate,
  type AeWeekStart,
} from "@applied-entropy/core";
import {
  buildPlanningMonthGrid,
  buildPlanningWeekGrid,
  normalizeCategoryIndex,
  stepCalendarFocus,
  type AeCalendarEvent,
  type AeCalendarNavDirection,
  type AeCalendarView,
  type AePlanningCategory,
} from "@applied-entropy/core/planning";
import { computed, nextTick, ref, useId } from "vue";

export interface AeCalendarProps {
  events?: readonly AeCalendarEvent[];
  categories?: readonly AePlanningCategory[];
  today?: AeIsoDate;
  weekStartsOn?: AeWeekStart;
  locale?: string;
  maxChipsPerDay?: number;
  startHour?: number;
  endHour?: number;
  hourPx?: number;
  headingTag?: "h2" | "h3" | "h4";
}

const props = withDefaults(defineProps<AeCalendarProps>(), {
  events: () => [],
  categories: () => [],
  today: undefined,
  weekStartsOn: 1,
  locale: undefined,
  maxChipsPerDay: 3,
  startHour: 8,
  endHour: 22,
  hourPx: 44,
  headingTag: "h3",
});

const focus = defineModel<AeIsoDate>("focus");
const view = defineModel<AeCalendarView>("view", { default: "month" });

const emit = defineEmits<{
  select: [date: AeIsoDate];
  "event-click": [event: AeCalendarEvent];
}>();

const rootRef = ref<HTMLElement | null>(null);
const radioGroupName = `ae-cal-${useId()}-view`;

const resolvedToday = computed<AeIsoDate>(() =>
  props.today && isIsoDate(props.today) ? props.today : getTodayIso(),
);

const resolvedFocus = computed<AeIsoDate>(() =>
  focus.value && isIsoDate(focus.value) ? focus.value : resolvedToday.value,
);

const resolvedLocale = computed<string>(() => props.locale ?? getDefaultLocale());

const monthView = computed(() =>
  buildPlanningMonthGrid({
    focusDate: resolvedFocus.value,
    today: resolvedToday.value,
    events: props.events,
    weekStartsOn: props.weekStartsOn,
    locale: resolvedLocale.value,
    maxChipsPerDay: props.maxChipsPerDay,
  }),
);

const weekView = computed(() =>
  buildPlanningWeekGrid({
    focusDate: resolvedFocus.value,
    today: resolvedToday.value,
    events: props.events,
    weekStartsOn: props.weekStartsOn,
    locale: resolvedLocale.value,
    startHour: props.startHour,
    endHour: props.endHour,
    hourPx: props.hourPx,
  }),
);

const titleText = computed(() =>
  view.value === "week" ? weekView.value.title : monthView.value.title,
);

function navigate(direction: AeCalendarNavDirection): void {
  const next = stepCalendarFocus(resolvedFocus.value, view.value, direction, resolvedToday.value);
  focus.value = next;
}

async function moveDayFocus(nextDate: AeIsoDate): Promise<void> {
  focus.value = nextDate;
  emit("select", nextDate);
  await nextTick();
  rootRef.value
    ?.querySelector<HTMLButtonElement>(`.ae-calendar__num[data-date="${nextDate}"]`)
    ?.focus();
}

function onDayKeydown(date: AeIsoDate, event: KeyboardEvent): void {
  const nextDate = getNextCalendarDate(date, event.key, {
    weekStartsOn: props.weekStartsOn,
  });
  if (!nextDate) {
    return;
  }
  event.preventDefault();
  void moveDayFocus(nextDate);
}

function openDayInWeek(date: AeIsoDate): void {
  focus.value = date;
  view.value = "week";
  emit("select", date);
}

function formatChipText(event: AeCalendarEvent): string {
  return event.start ? `${event.start} ${event.title}` : event.title;
}
</script>

<template>
  <div ref="rootRef" class="ae-calendar" :data-view="view" :data-focus="resolvedFocus">
    <div class="ae-calendar__bar">
      <component :is="headingTag" class="ae-calendar__title" aria-live="polite">{{
        titleText
      }}</component>
      <div class="ae-calendar__nav">
        <button
          class="ae-btn ae-btn--ghost ae-btn--sm"
          type="button"
          data-cal-nav="today"
          @click="navigate('today')"
        >
          Today
        </button>
        <button
          class="ae-btn ae-btn--ghost ae-btn--sm ae-btn--icon"
          type="button"
          data-cal-nav="prev"
          aria-label="Previous"
          @click="navigate('prev')"
        >
          <i class="ae-i ae-i-chevron-left" aria-hidden="true" />
        </button>
        <button
          class="ae-btn ae-btn--ghost ae-btn--sm ae-btn--icon"
          type="button"
          data-cal-nav="next"
          aria-label="Next"
          @click="navigate('next')"
        >
          <i class="ae-i ae-i-chevron-right" aria-hidden="true" />
        </button>
      </div>
      <div class="ae-segmented" role="radiogroup" aria-label="View">
        <label>
          <input
            type="radio"
            :name="radioGroupName"
            value="month"
            :checked="view === 'month'"
            @change="view = 'month'"
          />
          Month
        </label>
        <label>
          <input
            type="radio"
            :name="radioGroupName"
            value="week"
            :checked="view === 'week'"
            @change="view = 'week'"
          />
          Week
        </label>
      </div>
    </div>

    <ul
      v-if="categories.length > 0"
      class="ae-cat-legend ae-calendar__legend"
      aria-label="Categories"
    >
      <li v-for="category in categories" :key="category.id">
        <span class="ae-cat" :data-cat="category.id">{{ category.label }}</span>
      </li>
    </ul>

    <div class="ae-calendar__body">
      <div
        v-if="view === 'month'"
        class="ae-calendar__month"
        role="grid"
        :aria-label="monthView.title"
      >
        <div class="ae-calendar__row ae-calendar__row--head" role="row">
          <div
            v-for="weekday in monthView.weekdays"
            :key="weekday"
            class="ae-calendar__dow"
            role="columnheader"
          >
            {{ weekday }}
          </div>
        </div>
        <div
          v-for="(week, weekIndex) in monthView.weeks"
          :key="weekIndex"
          class="ae-calendar__row"
          role="row"
        >
          <div
            v-for="cell in week"
            :key="cell.date"
            class="ae-calendar__day"
            role="gridcell"
            :data-outside="cell.inMonth ? undefined : ''"
            :aria-selected="cell.isFocused ? 'true' : undefined"
          >
            <button
              class="ae-calendar__num"
              type="button"
              :data-date="cell.date"
              :tabindex="cell.isFocused ? 0 : -1"
              :aria-label="cell.ariaLabel"
              :aria-current="cell.isToday ? 'date' : undefined"
              @click="moveDayFocus(cell.date)"
              @keydown="onDayKeydown(cell.date, $event)"
            >
              {{ cell.day }}
            </button>
            <div class="ae-calendar__events">
              <span
                v-for="(ev, evIndex) in cell.visibleEvents"
                :key="ev.id ?? `${cell.date}-${evIndex}`"
                class="ae-calendar__chip"
                :data-cat="normalizeCategoryIndex(ev.category)"
                :title="formatChipText(ev)"
                @click="emit('event-click', ev)"
              >
                <span class="ae-calendar__chip-text">{{ formatChipText(ev) }}</span>
              </span>
              <button
                v-if="cell.overflowCount > 0"
                class="ae-calendar__more"
                type="button"
                :data-more="cell.date"
                @click="openDayInWeek(cell.date)"
              >
                +{{ cell.overflowCount }} more
              </button>
            </div>
          </div>
        </div>
      </div>

      <div v-else class="ae-calendar__week" role="grid" :aria-label="weekView.title">
        <div class="ae-calendar__wrow ae-calendar__wrow--head" role="row">
          <div class="ae-calendar__gutter" />
          <div
            v-for="day in weekView.days"
            :key="day.date"
            class="ae-calendar__whead"
            role="columnheader"
            :aria-current="day.isToday ? 'date' : undefined"
          >
            <span>{{ day.weekdayShort }}</span>
            <b class="ae-calendar__num ae-calendar__num--static">{{ day.day }}</b>
          </div>
        </div>
        <div
          class="ae-calendar__wrow ae-calendar__wrow--body"
          role="row"
          :style="{
            '--ae-calendar-hours': String(weekView.endHour - weekView.startHour),
            '--ae-calendar-hour-px': `${weekView.hourPx}px`,
          }"
        >
          <div class="ae-calendar__gutter">
            <span v-for="hour in weekView.hours" :key="hour" class="ae-calendar__hour">{{
              hour
            }}</span>
          </div>
          <div
            v-for="day in weekView.days"
            :key="day.date"
            class="ae-calendar__col"
            role="gridcell"
          >
            <div
              v-for="(block, blockIdx) in day.blocks"
              :key="block.event.id ?? `${day.date}-${blockIdx}`"
              class="ae-calendar__block"
              :data-cat="block.category"
              tabindex="0"
              :title="block.tooltip"
              :style="{
                left: block.leftCss,
                width: block.widthCss,
                top: `${block.topPx}px`,
                height: `${block.heightPx}px`,
              }"
              @click="emit('event-click', block.event)"
            >
              <b>{{ block.event.title }}</b>
              <span v-if="block.showTimeRange && block.event.start && block.event.end">{{
                `${block.event.start} to ${block.event.end}`
              }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
