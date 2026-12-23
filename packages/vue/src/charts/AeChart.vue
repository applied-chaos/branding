<script setup lang="ts">
import {
  AE_CHART_DEFAULT_EMPTY_TEXT,
  AE_CHART_DEFAULT_EMPTY_TITLE,
  AE_CHART_DEFAULT_GAP_LABEL,
  AE_CHART_DEFAULT_HEIGHT,
  AE_CHART_DEFAULT_WIDTH,
  AE_CHART_SKELETON_HEIGHTS,
  computeBarListChart,
  computeCartesianChart,
  computeChartTipPosition,
  computeDonutChart,
  computeHeatmapChart,
  fitChartSize,
  moveChartFocus,
  parseTipString,
  resolveChartType,
  syncChartTabStops,
  type AeBarListItemInput,
  type AeChartGap,
  type AeChartOptions,
  type AeChartSeries,
  type AeChartSize,
  type AeChartTableData,
  type AeChartTooltipData,
  type AeChartType,
  type AeDonutSegmentInput,
  type AeHeatmapCellInput,
} from "@applied-entropy/core/charts";
import { computed, nextTick, onBeforeUnmount, onMounted, onUpdated, ref, watch } from "vue";
import AeChartLegend from "./AeChartLegend.vue";

export interface AeChartProps {
  title: string;
  type?: AeChartType;
  spark?: boolean;
  bar?: boolean;
  area?: boolean;
  series?: readonly AeChartSeries[];
  categories?: readonly string[];
  from?: number;
  to?: number;
  gaps?: readonly AeChartGap[];
  gapLabel?: string;
  intY?: boolean;
  width?: number;
  height?: number;
  w?: number;
  h?: number;
  maxPoints?: number;
  smooth?: boolean;
  unit?: string;
  locale?: string | null;
  timeZone?: string;
  showEndDots?: boolean;
  showEndLabels?: boolean;
  peakLabel?: boolean;
  fit?: boolean;
  items?: readonly AeBarListItemInput[];
  max?: number;
  segments?: readonly AeDonutSegmentInput[];
  totalLabel?: string;
  caption?: string;
  cells?: readonly AeHeatmapCellInput[];
  thresholds?: readonly [number, number, number, number];
  fewerLabel?: string;
  moreLabel?: string;
  categoryLabel?: string;
  valueLabel?: string;
  legend?: boolean;
  legendLabel?: string;
  table?: boolean;
  tableLabel?: string;
  loading?: boolean;
  loadingLabel?: string;
  emptyTitle?: string;
  emptyText?: string;
}

const props = withDefaults(defineProps<AeChartProps>(), {
  type: undefined,
  spark: false,
  bar: false,
  area: false,
  series: () => [],
  categories: undefined,
  from: undefined,
  to: undefined,
  gaps: () => [],
  gapLabel: AE_CHART_DEFAULT_GAP_LABEL,
  intY: false,
  width: undefined,
  height: undefined,
  w: undefined,
  h: undefined,
  maxPoints: undefined,
  smooth: false,
  unit: undefined,
  locale: undefined,
  timeZone: undefined,
  showEndDots: undefined,
  showEndLabels: false,
  peakLabel: false,
  fit: false,
  items: () => [],
  max: undefined,
  segments: () => [],
  totalLabel: undefined,
  caption: undefined,
  cells: () => [],
  thresholds: undefined,
  fewerLabel: undefined,
  moreLabel: undefined,
  categoryLabel: undefined,
  valueLabel: undefined,
  legend: undefined,
  legendLabel: undefined,
  table: false,
  tableLabel: "View as table",
  loading: false,
  loadingLabel: "Loading chart",
  emptyTitle: AE_CHART_DEFAULT_EMPTY_TITLE,
  emptyText: AE_CHART_DEFAULT_EMPTY_TEXT,
});

const chartType = computed<AeChartType>(() =>
  resolveChartType({
    type: props.type,
    spark: props.spark,
    bar: props.bar,
    area: props.area,
  }),
);

const resolvedWidth = computed(() => props.width ?? props.w);
const resolvedHeight = computed(() => props.height ?? props.h);

/** Measured once mounted, so chart text keeps its size however wide the chart is. */
const fitted = ref<AeChartSize | null>(null);

const cartesianLayout = computed(() => {
  const t = chartType.value;
  if (t === "barlist" || t === "donut" || t === "heatmap") {
    return null;
  }
  return computeCartesianChart({
    type: t,
    series: props.series,
    categories: props.categories,
    from: props.from,
    to: props.to,
    gaps: props.gaps,
    gapLabel: props.gapLabel,
    intY: props.intY,
    width: fitted.value?.width ?? resolvedWidth.value,
    height: fitted.value?.height ?? resolvedHeight.value,
    maxPoints: props.maxPoints,
    smooth: props.smooth,
    unit: props.unit,
    locale: props.locale,
    timeZone: props.timeZone,
    showEndDots: props.showEndDots,
    showEndLabels: props.showEndLabels,
    peakLabel: props.peakLabel,
    categoryLabel: props.categoryLabel,
  });
});

const barListLayout = computed(() => {
  if (chartType.value !== "barlist") return null;
  return computeBarListChart({
    items: props.items,
    max: props.max,
    unit: props.unit,
    locale: props.locale,
    categoryLabel: props.categoryLabel,
    valueLabel: props.valueLabel,
  });
});

const donutLayout = computed(() => {
  if (chartType.value !== "donut") return null;
  return computeDonutChart({
    segments: props.segments,
    totalLabel: props.totalLabel,
    caption: props.caption,
    unit: props.unit,
    locale: props.locale,
    categoryLabel: props.categoryLabel,
    valueLabel: props.valueLabel,
  });
});

const heatmapLayout = computed(() => {
  if (chartType.value !== "heatmap") return null;
  return computeHeatmapChart({
    cells: props.cells,
    valueLabel: props.valueLabel,
    unit: props.unit,
    locale: props.locale,
    timeZone: props.timeZone,
    thresholds: props.thresholds,
    fewerLabel: props.fewerLabel,
    moreLabel: props.moreLabel,
  });
});

const activeTable = computed<AeChartTableData | null>(() => {
  if (!props.table) return null;
  if (chartType.value === "barlist") return barListLayout.value?.table ?? null;
  if (chartType.value === "donut") return donutLayout.value?.table ?? null;
  if (chartType.value === "heatmap") return heatmapLayout.value?.table ?? null;
  return cartesianLayout.value?.table ?? null;
});

const hasData = computed(() => {
  if (chartType.value === "barlist") return barListLayout.value !== null;
  if (chartType.value === "donut") return donutLayout.value !== null;
  if (chartType.value === "heatmap") return heatmapLayout.value !== null;
  return cartesianLayout.value !== null;
});

const showCartesianLegend = computed(() => {
  const layout = cartesianLayout.value;
  if (!layout || layout.legend.length === 0) return false;
  return props.legend ?? (layout.multi || layout.hasGaps);
});

const gapLegendText = computed(() =>
  cartesianLayout.value?.hasGaps ? `Shaded: ${props.gapLabel.toLowerCase()}` : undefined,
);

const sparkViewBox = computed(
  () =>
    cartesianLayout.value?.viewBox ??
    `0 0 ${resolvedWidth.value ?? 240} ${resolvedHeight.value ?? 40}`,
);

const figureRef = ref<HTMLElement | null>(null);
const tipRef = ref<HTMLElement | null>(null);
const activeTip = ref<AeChartTooltipData | null>(null);
const tipTranslate = ref("0px 0px");
const cursorX = ref("0");
const cursorVisible = ref(false);

function hideTip(): void {
  activeTip.value = null;
  cursorVisible.value = false;
}

function positionTip(clientX: number, clientY: number): void {
  const el = tipRef.value;
  if (!el) return;
  const pos = computeChartTipPosition(
    clientX,
    clientY,
    el.offsetWidth,
    el.offsetHeight,
    window.innerWidth,
    window.innerHeight,
  );
  tipTranslate.value = `${pos.x}px ${pos.y}px`;
}

async function showTipForTarget(target: Element, clientX: number, clientY: number): Promise<void> {
  const raw = target.getAttribute("data-tip");
  if (!raw) {
    hideTip();
    return;
  }
  activeTip.value = parseTipString(raw);
  const xVal = target.getAttribute("data-x");
  if (xVal) {
    cursorX.value = xVal;
    cursorVisible.value = true;
  } else {
    cursorVisible.value = false;
  }
  await nextTick();
  positionTip(clientX, clientY);
}

function findTipTarget(eventTarget: EventTarget | null): Element | null {
  if (!(eventTarget instanceof Element)) return null;
  const matched = eventTarget.closest("[data-tip]");
  if (!matched) return null;
  if (figureRef.value && !figureRef.value.contains(matched)) return null;
  return matched;
}

function onPointerMove(event: PointerEvent): void {
  const target = findTipTarget(event.target);
  if (target) {
    void showTipForTarget(target, event.clientX, event.clientY);
  } else {
    hideTip();
  }
}

function onFocusIn(event: FocusEvent): void {
  const target = findTipTarget(event.target);
  if (!target) return;
  const rect = target.getBoundingClientRect();
  void showTipForTarget(target, rect.left + rect.width / 2, rect.top);
}

function onFocusOut(event: FocusEvent): void {
  if (!findTipTarget(event.relatedTarget)) {
    hideTip();
  }
}

function onKeyDown(event: KeyboardEvent): void {
  if (event.key === "Escape" && activeTip.value) {
    hideTip();
  }
}

function measure(): void {
  const svg = figureRef.value?.querySelector(":scope > .ae-chart__plot > svg");
  if (!svg) {
    fitted.value = null;
    return;
  }
  const available = svg.getBoundingClientRect().width;
  if (available === 0) return;
  const next = fitChartSize(available, {
    width: resolvedWidth.value ?? AE_CHART_DEFAULT_WIDTH,
    height: resolvedHeight.value ?? AE_CHART_DEFAULT_HEIGHT,
  });
  if (next.width !== fitted.value?.width || next.height !== fitted.value.height) {
    fitted.value = next;
  }
}

let observer: ResizeObserver | null = null;

watch(
  figureRef,
  (el, previous) => {
    if (previous) observer?.unobserve(previous);
    if (el) observer?.observe(el);
  },
  { flush: "post" },
);

watch([resolvedWidth, resolvedHeight, chartType, cartesianLayout], measure, { flush: "post" });

onMounted(() => {
  document.addEventListener("keydown", onKeyDown);
  observer = new ResizeObserver(measure);
  if (figureRef.value) {
    observer.observe(figureRef.value);
    syncChartTabStops(figureRef.value);
  }
  measure();
});

onUpdated(() => {
  if (figureRef.value) syncChartTabStops(figureRef.value);
});

onBeforeUnmount(() => {
  observer?.disconnect();
  document.removeEventListener("keydown", onKeyDown);
  hideTip();
});

export type { AeChartOptions };
</script>

<template>
  <svg
    v-if="chartType === 'sparkline'"
    class="ae-chart__spark"
    :viewBox="sparkViewBox"
    preserveAspectRatio="none"
    aria-hidden="true"
  >
    <template v-if="cartesianLayout">
      <path
        v-for="line in cartesianLayout.lines"
        v-show="line.path"
        :key="line.name"
        class="ae-chart__line"
        :data-s="line.seriesIndex || undefined"
        :d="line.path"
      />
    </template>
  </svg>

  <figure
    v-else
    ref="figureRef"
    class="ae-chart"
    @pointermove="onPointerMove"
    @pointerleave="hideTip"
    @focusin="onFocusIn"
    @keydown="moveChartFocus"
    @focusout="onFocusOut"
  >
    <div v-if="loading" class="ae-chart-skeleton" role="status" :aria-label="loadingLabel">
      <div
        v-for="(barH, idx) in AE_CHART_SKELETON_HEIGHTS"
        :key="idx"
        class="ae-skeleton"
        :style="{ '--ae-chart-skeleton-h': `${barH}%` }"
      />
    </div>

    <div v-else-if="!hasData" class="ae-chart-empty">
      <strong>{{ emptyTitle }}</strong>
      <span>{{ emptyText }}</span>
    </div>

    <template v-else-if="chartType === 'barlist' && barListLayout">
      <ul class="ae-barlist" :aria-label="title">
        <li v-for="(item, idx) in barListLayout.items" :key="`${idx}-${item.label}`">
          <span class="ae-barlist__label">{{ item.label }}</span>
          <span class="ae-barlist__track" aria-hidden="true">
            <i
              :style="{ '--ae-barlist-value': String(item.percent) }"
              :data-s="item.seriesIndex || undefined"
            />
          </span>
          <span class="ae-barlist__value">{{ item.displayValue }}</span>
        </li>
      </ul>
    </template>

    <template v-else-if="chartType === 'donut' && donutLayout">
      <div class="ae-donut">
        <div class="ae-donut__ring">
          <svg
            viewBox="0 0 168 168"
            role="graphics-document"
            :aria-label="`${title}, ${donutLayout.totalLabel}`"
          >
            <circle
              v-for="(seg, idx) in donutLayout.segments"
              :key="`${idx}-${seg.label}`"
              class="ae-donut__seg"
              :data-s="seg.seriesIndex"
              cx="84"
              cy="84"
              r="75"
              pathLength="100"
              :stroke-dasharray="seg.dashArray"
              :stroke-dashoffset="seg.dashOffset"
              tabindex="0"
              role="graphics-symbol"
              :aria-label="seg.ariaLabel"
              :data-tip="seg.tipText"
            />
          </svg>
          <div class="ae-donut__centre">
            <span class="ae-donut__total">{{ donutLayout.totalLabel }}</span>
            <span v-if="donutLayout.caption" class="ae-donut__caption">
              {{ donutLayout.caption }}
            </span>
          </div>
        </div>
        <AeChartLegend
          v-if="legend !== false"
          variant="list"
          :items="donutLayout.legend"
          :label="legendLabel ?? title"
        />
      </div>
    </template>

    <template v-else-if="chartType === 'heatmap' && heatmapLayout">
      <div class="ae-heat">
        <div class="ae-heat__scroll">
          <div class="ae-heat__months" aria-hidden="true">
            <span
              v-for="(month, idx) in heatmapLayout.months"
              :key="`${idx}-${month.label}`"
              :style="{ gridColumn: String(month.column) }"
            >
              {{ month.label }}
            </span>
          </div>
          <div class="ae-heat__grid" role="group" :aria-label="title">
            <div
              v-for="cell in heatmapLayout.cells"
              :key="cell.key"
              class="ae-heat__cell"
              :data-l="cell.level"
              tabindex="0"
              role="button"
              :aria-label="cell.ariaLabel"
              :data-tip="cell.tipText"
            />
          </div>
        </div>
        <div class="ae-heat__scale" aria-hidden="true">
          <span>{{ heatmapLayout.fewerLabel }}</span>
          <i data-l="0" />
          <i data-l="1" />
          <i data-l="2" />
          <i data-l="3" />
          <i data-l="4" />
          <span>{{ heatmapLayout.moreLabel }}</span>
        </div>
      </div>
    </template>

    <template v-else-if="cartesianLayout">
      <AeChartLegend
        v-if="showCartesianLegend"
        :variant="cartesianLayout.isBar ? 'default' : 'lines'"
        :items="cartesianLayout.legend"
        :label="legendLabel ?? 'Series'"
        :gap-text="gapLegendText"
      />
      <div class="ae-chart__plot" :class="{ 'ae-chart__plot--fit': fit }">
        <svg :viewBox="cartesianLayout.viewBox" role="graphics-document" :aria-label="title">
          <template v-for="tick in cartesianLayout.yTicks" :key="tick.pos">
            <line
              class="ae-chart__grid"
              :x1="cartesianLayout.plot.left"
              :x2="cartesianLayout.plot.right"
              :y1="tick.pos"
              :y2="tick.pos"
            />
            <text :x="cartesianLayout.plot.left" dx="-6" :y="tick.pos" dy="3" text-anchor="end">
              {{ tick.label }}
            </text>
          </template>
          <line
            class="ae-chart__baseline"
            :x1="cartesianLayout.plot.left"
            :x2="cartesianLayout.plot.right"
            :y1="cartesianLayout.plot.bottom"
            :y2="cartesianLayout.plot.bottom"
          />
          <text
            v-for="(tick, idx) in cartesianLayout.xTicks"
            :key="idx"
            :x="tick.pos"
            :y="cartesianLayout.plot.bottom"
            dy="16"
            :text-anchor="tick.anchor ?? 'middle'"
          >
            {{ tick.label }}
          </text>

          <g v-if="cartesianLayout.isBar" class="ae-chart__bars">
            <path
              v-for="(barItem, idx) in cartesianLayout.bars"
              :key="idx"
              :class="barItem.isSegment ? 'ae-chart__seg' : 'ae-chart__bar'"
              :data-s="barItem.seriesIndex || undefined"
              :d="barItem.d"
              tabindex="0"
              role="graphics-symbol"
              :aria-label="barItem.ariaLabel"
              :data-tip="barItem.tipText"
            />
          </g>

          <template v-else>
            <template v-for="line in cartesianLayout.lines" :key="line.name">
              <path
                v-if="line.areaPath"
                class="ae-chart__area"
                :data-s="line.seriesIndex || undefined"
                :d="line.areaPath"
              />
              <path
                v-if="line.bandPath"
                class="ae-chart__area"
                :data-s="line.seriesIndex || undefined"
                :d="line.bandPath"
              />
              <path
                v-if="line.path"
                class="ae-chart__line"
                :data-s="line.seriesIndex || undefined"
                :d="line.path"
              />
              <circle
                v-for="(dot, idx) in line.dots"
                :key="idx"
                class="ae-chart__dot"
                :data-s="line.seriesIndex || undefined"
                :cx="dot.x"
                :cy="dot.y"
                r="3.5"
              />
              <text
                v-if="line.endLabel"
                class="ae-chart__name"
                :x="line.endLabel.x"
                :y="line.endLabel.y"
              >
                {{ line.endLabel.text }}
              </text>
            </template>

            <line
              class="ae-chart__cursor"
              :x1="cursorX"
              :x2="cursorX"
              :y1="cartesianLayout.plot.top"
              :y2="cartesianLayout.plot.bottom"
              :style="{ opacity: cursorVisible ? '1' : '0' }"
            />

            <rect
              v-for="(hit, idx) in cartesianLayout.hits"
              :key="idx"
              class="ae-chart__hit"
              tabindex="0"
              role="graphics-symbol"
              :aria-label="hit.ariaLabel"
              :x="hit.x"
              :y="cartesianLayout.plot.top"
              :width="hit.w"
              :height="cartesianLayout.plot.height"
              :data-x="hit.xc"
              :data-tip="hit.tipText"
            />
          </template>

          <rect
            v-for="(gap, idx) in cartesianLayout.gaps"
            :key="`g-${idx}`"
            class="ae-chart__area"
            :x="gap.x"
            :y="cartesianLayout.plot.top"
            :width="gap.w"
            :height="cartesianLayout.plot.height"
            :data-tip="gap.tipText"
          />

          <text
            v-if="cartesianLayout.peak"
            class="ae-chart__value"
            :x="cartesianLayout.peak.x"
            :y="cartesianLayout.peak.y"
            text-anchor="middle"
          >
            {{ cartesianLayout.peak.text }}
          </text>
        </svg>
      </div>
    </template>

    <details v-if="activeTable && !loading && hasData" class="ae-chart__table">
      <summary>{{ tableLabel }}</summary>
      <div class="ae-table-wrap" role="region" :aria-label="`${title} data`" tabindex="0">
        <table class="ae-table ae-table--compact">
          <thead>
            <tr>
              <th v-for="header in activeTable.headers" :key="header" scope="col">
                {{ header }}
              </th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in activeTable.rows" :key="row.key">
              <th scope="row">{{ row.label }}</th>
              <td v-for="(cell, idx) in row.cells" :key="idx" class="ae-table__num">
                {{ cell }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </details>

    <Teleport to="body">
      <div
        v-if="activeTip"
        ref="tipRef"
        class="ae-chart-tip"
        data-open=""
        role="tooltip"
        :style="{ translate: tipTranslate }"
      >
        <div class="ae-chart-tip__title">{{ activeTip.title }}</div>
        <div
          v-for="(row, idx) in activeTip.rows"
          :key="idx"
          class="ae-chart-tip__row"
          :data-s="row.series || undefined"
        >
          {{ row.name }}<b>{{ row.value }}</b>
        </div>
      </div>
    </Teleport>
  </figure>
</template>
