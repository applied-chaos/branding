<script setup lang="ts">
import { getDefaultLocale } from "@applied-entropy/core";
import {
  buildGanttLayout,
  type AeGanttItem,
  type AePlanningCategory,
} from "@applied-entropy/core/planning";
import { computed } from "vue";

export interface AeGanttProps {
  items: readonly AeGanttItem[];
  categories?: readonly AePlanningCategory[];
  rangeStart?: string;
  rangeEnd?: string;
  today?: string;
  locale?: string;
  label?: string;
  taskHeader?: string;
}

const props = withDefaults(defineProps<AeGanttProps>(), {
  categories: () => [],
  rangeStart: undefined,
  rangeEnd: undefined,
  today: undefined,
  locale: undefined,
  label: "Timeline",
  taskHeader: "Task",
});

const layout = computed(() =>
  buildGanttLayout({
    items: props.items,
    rangeStart: props.rangeStart,
    rangeEnd: props.rangeEnd,
    today: props.today,
    locale: props.locale ?? getDefaultLocale(),
  }),
);
</script>

<template>
  <div class="ae-gantt" :style="{ '--ae-gantt-cols': String(Math.max(1, layout.ticks.length)) }">
    <ul v-if="categories.length > 0" class="ae-cat-legend ae-gantt__legend" aria-label="Categories">
      <li v-for="category in categories" :key="category.id">
        <span class="ae-cat" :data-cat="category.id">{{ category.label }}</span>
      </li>
    </ul>

    <div class="ae-gantt__scroll" role="region" :aria-label="label" tabindex="0">
      <div class="ae-gantt__inner">
        <div class="ae-gantt__row ae-gantt__row--head">
          <span class="ae-gantt__name">{{ taskHeader }}</span>
          <div class="ae-gantt__track">
            <span
              v-for="tick in layout.ticks"
              :key="tick.date"
              class="ae-gantt__tick"
              :style="{ left: `${tick.leftPct}%`, width: `${tick.widthPct}%` }"
            >
              {{ tick.label }}
            </span>
          </div>
        </div>

        <div v-for="row in layout.rows" :key="row.id" class="ae-gantt__row" :data-id="row.id">
          <span class="ae-gantt__name">{{ row.label }}</span>
          <div class="ae-gantt__track">
            <span
              v-if="row.milestone"
              class="ae-gantt__milestone"
              :data-cat="row.category"
              :style="{ left: `${row.leftPct}%` }"
              :title="row.summary"
            >
              <span class="ae-visually-hidden">{{ row.summary }}</span>
            </span>
            <span
              v-else
              class="ae-gantt__bar"
              :data-cat="row.category"
              :style="{ left: `${row.leftPct}%`, width: `${row.widthPct}%` }"
              :title="row.summary"
            >
              <span class="ae-visually-hidden">{{ row.summary }}</span>
            </span>
            <span
              v-if="layout.todayPct !== null"
              class="ae-gantt__today"
              :style="{ left: `${layout.todayPct}%` }"
              aria-hidden="true"
            />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
