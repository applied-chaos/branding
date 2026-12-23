<script setup lang="ts">
import "@applied-entropy/styles/charts";
import {
  AeBarList,
  AeChart,
  AeDonutChart,
  AeHeatmap,
  AeSparkline,
} from "@applied-entropy/vue/charts";
import { mountChart, type AeChartHandle, type AeChartOptions } from "@applied-entropy/web/charts";
import { onBeforeUnmount } from "vue";
import ComponentDocFrame from "../../components/ComponentDocFrame.vue";
import DemoStage from "../../components/DemoStage.vue";
import type { ApiAttributeRow, ApiClassRow, ApiPropRow } from "../../components/apiTypes.js";

const stageHandles = new Map<string, AeChartHandle[]>();

function registerNativeCharts(
  stageKey: string,
  host: HTMLElement,
  mounts: ReadonlyArray<{ selector: string; options: AeChartOptions }>,
): void {
  const prev = stageHandles.get(stageKey);
  if (prev) {
    prev.forEach((h) => h.destroy());
  }
  const next: AeChartHandle[] = [];
  for (const item of mounts) {
    const target = host.querySelector<HTMLElement>(item.selector);
    if (target) {
      next.push(mountChart(target, item.options));
    }
  }
  stageHandles.set(stageKey, next);
}

onBeforeUnmount(() => {
  for (const handles of stageHandles.values()) {
    handles.forEach((h) => h.destroy());
  }
  stageHandles.clear();
});

const dayStart = Date.UTC(2026, 11, 14, 0, 0);
const dayEnd = dayStart + 23 * 3600_000;
const hourPts = (vals: number[]) => vals.map((v, i) => ({ t: dayStart + i * 3600_000, v }));

const lineAreaOptions: AeChartOptions = {
  title: "Request rate",
  type: "area",
  from: dayStart,
  to: dayEnd,
  smooth: true,
  unit: "req/min",
  table: true,
  series: [
    {
      name: "Requests",
      points: hourPts([
        189, 165, 141, 128, 121, 134, 179, 236, 298, 359, 386, 413, 440, 430, 461, 485, 505, 556,
        631, 712, 787, 743, 563, 338,
      ]),
    },
  ],
};

const multiSeriesOptions: AeChartOptions = {
  title: "Throughput by link type",
  type: "line",
  categories: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
  unit: "Mbps",
  showEndLabels: true,
  series: [
    { name: "Transit", values: [820, 790, 840, 880, 910, 1010, 1060] },
    { name: "Peering", values: [510, 480, 530, 560, 640, 720, 690] },
    { name: "Customers", values: [180, 170, 190, 210, 260, 330, 300] },
  ],
};

const bandPoints = hourPts([42, 46, 51, 49, 55, 62, 58, 66, 71, 68, 74, 79]);
const bandGapOptions: AeChartOptions = {
  title: "Median latency with p10-p90 band",
  type: "line",
  from: dayStart,
  to: dayStart + 11 * 3600_000,
  unit: "ms",
  timeZone: "UTC",
  gaps: [{ from: dayStart + 4.2 * 3600_000, to: dayStart + 5.8 * 3600_000 }],
  gapLabel: "Collector offline",
  series: [
    {
      name: "Median",
      points: bandPoints,
      band: bandPoints.map((p) => ({ t: p.t, lo: Math.max(0, p.v - 12), hi: p.v + 14 })),
    },
  ],
};

const sparkOptions: AeChartOptions = {
  title: "CPU load sparkline",
  type: "sparkline",
  from: dayStart,
  to: dayStart + 11 * 3600_000,
  series: [{ name: "CPU", points: hourPts([22, 28, 25, 34, 41, 38, 52, 49, 61, 58, 44, 39]) }],
};

const barOptions: AeChartOptions = {
  title: "Hit rate by service",
  type: "bar",
  categories: ["Steam", "Epic", "Battle.net", "Riot", "Origin", "Other"],
  unit: "%",
  peakLabel: true,
  table: true,
  series: [{ name: "Hit rate", values: [94, 88, 91, 83, 76, 62] }],
};

const groupedBarOptions: AeChartOptions = {
  title: "Weekly cache traffic",
  type: "grouped-bar",
  categories: ["Week 47", "Week 48", "Week 49", "Week 50"],
  unit: "TB",
  series: [
    { name: "Steam", values: [2.1, 2.4, 2.9, 3.4] },
    { name: "Epic", values: [0.8, 0.9, 1.4, 1.1] },
    { name: "Battle.net", values: [0.5, 0.4, 0.6, 0.7] },
  ],
};

const stackedBarOptions: AeChartOptions = {
  title: "Cache traffic by service",
  type: "stacked-bar",
  categories: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
  unit: "GB",
  series: [
    { name: "Steam", values: [310, 280, 340, 360, 410, 520, 560] },
    { name: "Epic", values: [90, 70, 120, 100, 150, 210, 190] },
    { name: "Battle.net", values: [60, 55, 50, 80, 70, 110, 95] },
    { name: "Riot", values: [40, 45, 38, 52, 60, 75, 70] },
  ],
};

const barListOptions: AeChartOptions = {
  title: "Top titles by cache hits",
  type: "barlist",
  unit: "TB",
  items: [
    { label: "Counter-Strike 2", value: 4.8 },
    { label: "Dota 2", value: 3.1 },
    { label: "Fortnite", value: 2.6 },
    { label: "Apex Legends", value: 1.9 },
    { label: "Rocket League", value: 1.2 },
    { label: "Valorant", value: 0.9 },
  ],
};

const donutOptions: AeChartOptions = {
  title: "Cache disk by service",
  type: "donut",
  unit: "TB",
  caption: "of 16 TB",
  segments: [
    { label: "Steam", value: 6.4 },
    { label: "Epic", value: 2.1 },
    { label: "Battle.net", value: 1.2 },
    { label: "Riot", value: 0.9 },
    { label: "Other", value: 0.8 },
  ],
};

const heatmapStart = Date.UTC(2026, 7, 10);
const heatmapCells = Array.from({ length: 84 }, (_, idx) => {
  const dayOfWeek = idx % 7;
  const wave = Math.round(((idx * 37) % 120) + (dayOfWeek >= 4 ? 190 : 30));
  const val = idx % 11 === 0 ? 0 : wave;
  return { date: heatmapStart + idx * 86_400_000, value: val };
});

const heatmapOptions: AeChartOptions = {
  title: "Plays per day",
  type: "heatmap",
  valueLabel: "Plays",
  cells: heatmapCells,
};

const emptyOptions: AeChartOptions = {
  title: "Empty series",
  type: "line",
  from: dayStart,
  to: dayEnd,
  series: [{ name: "Traffic", points: [] }],
};

const loadingOptions: AeChartOptions = {
  title: "Loading chart",
  loading: true,
};

const SCRIPT_END = "</" + "script>";

const lineAreaHtml = `<div id="chart-area"></div>
<script type="module">
  import "@applied-entropy/styles/charts";
  import { mountChart } from "@applied-entropy/web/charts";

  const handle = mountChart(document.getElementById("chart-area"), {
    title: "Request rate",
    type: "area",
    smooth: true,
    unit: "req/min",
    table: true,
    series: [{ name: "Requests", points }],
  });
${SCRIPT_END}`;

const lineAreaVue = `<script setup lang="ts">
import "@applied-entropy/styles/charts";
import { AeChart } from "@applied-entropy/vue/charts";
${SCRIPT_END}

<template>
  <AeChart
    title="Request rate"
    type="area"
    smooth
    unit="req/min"
    table
    :from="from"
    :to="to"
    :series="series"
  />
</template>`;

const multiSeriesHtml = `<div id="chart-multi"></div>
<script type="module">
  import { mountChart } from "@applied-entropy/web/charts";
  mountChart(document.getElementById("chart-multi"), {
    title: "Throughput by link type",
    type: "line",
    categories: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    unit: "Mbps",
    showEndLabels: true,
    series,
  });
${SCRIPT_END}`;

const multiSeriesVue = `<AeChart
  title="Throughput by link type"
  type="line"
  :categories="categories"
  unit="Mbps"
  show-end-labels
  :series="series"
/>`;

const bandGapHtml = `<div id="chart-band"></div>
<script type="module">
  import { mountChart } from "@applied-entropy/web/charts";
  mountChart(document.getElementById("chart-band"), {
    title: "Median latency with p10-p90 band",
    type: "line",
    unit: "ms",
    timeZone: "UTC",
    gaps: [{ from: gapFrom, to: gapTo }],
    gapLabel: "Collector offline",
    series: [{ name: "Median", points, band }],
  });
${SCRIPT_END}`;

const bandGapVue = `<AeChart
  title="Median latency with p10-p90 band"
  type="line"
  unit="ms"
  time-zone="UTC"
  :from="from"
  :to="to"
  :gaps="gaps"
  gap-label="Collector offline"
  :series="series"
/>`;

const sparkHtml = `<div id="chart-spark"></div>
<script type="module">
  import { mountChart } from "@applied-entropy/web/charts";
  mountChart(document.getElementById("chart-spark"), {
    title: "CPU load sparkline",
    type: "sparkline",
    series: [{ name: "CPU", points }],
  });
${SCRIPT_END}`;

const sparkVue = `<AeSparkline title="CPU load sparkline" :from="from" :to="to" :series="series" />`;

const barHtml = `<div id="chart-bar"></div>
<script type="module">
  import { mountChart } from "@applied-entropy/web/charts";
  mountChart(document.getElementById("chart-bar"), {
    title: "Hit rate by service",
    type: "bar",
    categories: ["Steam", "Epic", "Battle.net", "Riot", "Origin", "Other"],
    unit: "%",
    peakLabel: true,
    table: true,
    series: [{ name: "Hit rate", values: [94, 88, 91, 83, 76, 62] }],
  });
${SCRIPT_END}`;

const barVue = `<AeChart
  title="Hit rate by service"
  type="bar"
  :categories="categories"
  unit="%"
  peak-label
  table
  :series="series"
/>`;

const groupedStackedHtml = `<div class="ae-stack">
  <div id="chart-grouped"></div>
  <div id="chart-stacked"></div>
</div>`;

const groupedStackedVue = `<div class="ae-stack">
  <AeChart title="Weekly cache traffic" type="grouped-bar" :categories="weeks" unit="TB" :series="groupedSeries" />
  <AeChart title="Cache traffic by service" type="stacked-bar" :categories="days" unit="GB" :series="stackedSeries" />
</div>`;

const barListHtml = `<div id="chart-barlist"></div>
<script type="module">
  import { mountChart } from "@applied-entropy/web/charts";
  mountChart(document.getElementById("chart-barlist"), {
    title: "Top titles by cache hits",
    type: "barlist",
    unit: "TB",
    items,
  });
${SCRIPT_END}`;

const barListVue = `<AeBarList title="Top titles by cache hits" unit="TB" :items="items" />`;

const donutHtml = `<div id="chart-donut"></div>
<script type="module">
  import { mountChart } from "@applied-entropy/web/charts";
  mountChart(document.getElementById("chart-donut"), {
    title: "Cache disk by service",
    type: "donut",
    unit: "TB",
    caption: "of 16 TB",
    segments,
  });
${SCRIPT_END}`;

const donutVue = `<AeDonutChart title="Cache disk by service" unit="TB" caption="of 16 TB" :segments="segments" />`;

const heatmapHtml = `<div id="chart-heatmap"></div>
<script type="module">
  import { mountChart } from "@applied-entropy/web/charts";
  mountChart(document.getElementById("chart-heatmap"), {
    title: "Plays per day",
    type: "heatmap",
    valueLabel: "Plays",
    cells,
  });
${SCRIPT_END}`;

const heatmapVue = `<AeHeatmap title="Plays per day" value-label="Plays" :cells="cells" />`;

const statesHtml = `<div class="ae-stack">
  <div id="chart-empty"></div>
  <div id="chart-loading"></div>
</div>`;

const statesVue = `<div class="ae-stack">
  <AeChart title="Empty series" type="line" :series="[{ name: 'Traffic', points: [] }]" />
  <AeChart title="Loading chart" loading />
</div>`;

const propsApi: ApiPropRow[] = [
  {
    name: "title",
    type: "string",
    description:
      "Accessible name applied to the SVG graphics document and table region (required).",
  },
  {
    name: "type",
    type: '"line" | "area" | "bar" | "grouped-bar" | "stacked-bar" | "sparkline" | "barlist" | "donut" | "heatmap"',
    default: '"line"',
    description: "Chart variant. Boolean shorthands spark, bar, and area remain supported.",
  },
  {
    name: "series",
    type: "AeChartSeries[]",
    default: "[]",
    description: "Time-series points, categorical values, and optional confidence band ranges.",
  },
  {
    name: "categories",
    type: "string[]",
    default: "undefined",
    description:
      "Category labels for discrete X axes (bars, grouped/stacked bars, categorical lines).",
  },
  {
    name: "gaps",
    type: "AeChartGap[]",
    default: "[]",
    description: "Time spans that break lines and render shaded gap intervals.",
  },
  {
    name: "locale / timeZone",
    type: "string",
    default: 'document.lang || "en-GB" / "UTC"',
    description: "Intl formatting locale and IANA time zone for ticks, tooltips, and table rows.",
  },
  {
    name: "table",
    type: "boolean",
    default: "false",
    description: 'Renders a collapsible "View as table" <details> disclosure with tabular data.',
  },
  {
    name: "emptyText",
    type: "string",
    default: '"No data available"',
    description: "Body copy shown when the dataset is empty.",
  },
  {
    name: "loading",
    type: "boolean",
    default: "false",
    description: "Displays the bar-footprint skeleton state while data loads.",
  },
];

const attributesApi: ApiAttributeRow[] = [
  {
    attribute: "data-ae-chart",
    values: "present",
    description:
      "Declarative mount hook for initCharts(root); reads JSON options from a child <script type='application/json'> or data-ae-chart-config.",
  },
  {
    attribute: "data-s",
    values: '"1".."8"',
    description: "Selects a categorical token from --ae-cat-1 through --ae-cat-8.",
  },
  {
    attribute: "data-tip",
    values: '"Title;Name|Value|series"',
    description:
      "Tooltip payload attached to interactive SVG marks and heat-map cells. Marks that also have tabindex share one tab stop per chart: arrow keys, Home and End move between them, and left / right move a week in a heatmap.",
  },
  {
    attribute: "data-x",
    values: "SVG x coordinate",
    description: "Moves the vertical .ae-chart__cursor line on pointer hover or keyboard focus.",
  },
];

const classesApi: ApiClassRow[] = [
  { className: ".ae-chart", description: "Grid wrapper for legend, plot, and table disclosure." },
  {
    className: ".ae-chart__plot / --fit",
    description:
      "Scrollable SVG container (min-width 460px unless --fit is applied). Mounted charts redraw to its width, so axis text keeps its size and small charts show fewer ticks.",
  },
  {
    className: ".ae-chart__spark",
    description: "Inline sparkline SVG with non-scaling 1.5px stroke.",
  },
  {
    className: ".ae-legend / --lines / --list",
    description: "Series key in swatch, line-dash, or value-list layout.",
  },
  {
    className: ".ae-chart-tip",
    description: "Floating tooltip on --ae-overlay with 1px border and --ae-shadow-overlay.",
  },
  {
    className: ".ae-barlist",
    description: "HTML horizontal ranked bar list with responsive tracks.",
  },
  {
    className: ".ae-donut",
    description: "Ring chart on pathLength=100 with centre total and value legend.",
  },
  {
    className: ".ae-heat",
    description: "Weekly calendar heat map using the single-hue --ae-chart-seq-0..4 scale.",
  },
  {
    className: ".ae-chart-empty / .ae-chart-skeleton",
    description: "Dashed empty state and bar-footprint loading skeleton.",
  },
];
</script>

<template>
  <ComponentDocFrame
    title="Charts"
    description="Pure SVG and CSS charts shipped strictly on the Tier 2 /charts subpath with categorical series tokens (--ae-cat-1..8), single-hue heat maps, interactive hover/focus tooltips, and accessible table disclosures."
    package-path="@applied-entropy/{styles,core,web,vue}/charts"
    :props-api="propsApi"
    :attributes-api="attributesApi"
    :classes-api="classesApi"
  >
    <DemoStage
      title="Area and line with table disclosure"
      description="Smooth single-series area chart in --ae-chart-series with interactive cursor, hover/focus tooltip, and collapsible table view."
      stacked
      native-html="<div data-chart-area></div>"
      :html-code="lineAreaHtml"
      :vue-code="lineAreaVue"
      @native-ready="
        (el) =>
          registerNativeCharts('area', el, [
            { selector: '[data-chart-area]', options: lineAreaOptions },
          ])
      "
    >
      <template #vue>
        <AeChart v-bind="lineAreaOptions" />
      </template>
    </DemoStage>

    <DemoStage
      title="Multi-series line"
      description="Distinct categories use --ae-cat-1..8 in fixed order, never a spectrum gradient, paired with a line legend and direct end labels."
      stacked
      native-html="<div data-chart-multi></div>"
      :html-code="multiSeriesHtml"
      :vue-code="multiSeriesVue"
      @native-ready="
        (el) =>
          registerNativeCharts('multi', el, [
            { selector: '[data-chart-multi]', options: multiSeriesOptions },
          ])
      "
    >
      <template #vue>
        <AeChart v-bind="multiSeriesOptions" />
      </template>
    </DemoStage>

    <DemoStage
      title="Confidence band and gap shading"
      description="Confidence intervals shade around the series while outage intervals break the line and display shaded gap spans."
      stacked
      native-html="<div data-chart-band></div>"
      :html-code="bandGapHtml"
      :vue-code="bandGapVue"
      @native-ready="
        (el) =>
          registerNativeCharts('band', el, [
            { selector: '[data-chart-band]', options: bandGapOptions },
          ])
      "
    >
      <template #vue>
        <AeChart v-bind="bandGapOptions" />
      </template>
    </DemoStage>

    <DemoStage
      title="Sparkline"
      description="Minimal inline trend line with non-scaling stroke and no axes, legend, or tooltip chrome."
      native-html='<div data-chart-spark style="max-width:260px"></div>'
      :html-code="sparkHtml"
      :vue-code="sparkVue"
      @native-ready="
        (el) =>
          registerNativeCharts('spark', el, [
            { selector: '[data-chart-spark]', options: sparkOptions },
          ])
      "
    >
      <template #vue>
        <div style="max-width: 260px">
          <AeSparkline
            :title="sparkOptions.title"
            :from="sparkOptions.from"
            :to="sparkOptions.to"
            :series="sparkOptions.series!"
          />
        </div>
      </template>
    </DemoStage>

    <DemoStage
      title="Bar chart"
      description="Single-series rounded-top bars anchored to the zero baseline with peak direct label and hover/focus dimming."
      stacked
      native-html="<div data-chart-bar></div>"
      :html-code="barHtml"
      :vue-code="barVue"
      @native-ready="
        (el) =>
          registerNativeCharts('bar', el, [{ selector: '[data-chart-bar]', options: barOptions }])
      "
    >
      <template #vue>
        <AeChart v-bind="barOptions" />
      </template>
    </DemoStage>

    <DemoStage
      title="Grouped and stacked bars"
      description="Compare categories side by side with grouped bars or show parts of a total with stacked segments and automatic total tooltips."
      stacked
      native-html='<div class="ae-stack"><div data-chart-grouped></div><div data-chart-stacked></div></div>'
      :html-code="groupedStackedHtml"
      :vue-code="groupedStackedVue"
      @native-ready="
        (el) =>
          registerNativeCharts('grouped-stacked', el, [
            { selector: '[data-chart-grouped]', options: groupedBarOptions },
            { selector: '[data-chart-stacked]', options: stackedBarOptions },
          ])
      "
    >
      <template #vue>
        <div class="ae-stack">
          <AeChart v-bind="groupedBarOptions" />
          <AeChart v-bind="stackedBarOptions" />
        </div>
      </template>
    </DemoStage>

    <DemoStage
      title="Horizontal bar list"
      description="Ranked categories rendered as semantic HTML so long labels stay legible and tabular values align right."
      native-html="<div data-chart-barlist></div>"
      :html-code="barListHtml"
      :vue-code="barListVue"
      @native-ready="
        (el) =>
          registerNativeCharts('barlist', el, [
            { selector: '[data-chart-barlist]', options: barListOptions },
          ])
      "
    >
      <template #vue>
        <AeBarList
          :title="barListOptions.title"
          :unit="barListOptions.unit"
          :items="barListOptions.items!"
        />
      </template>
    </DemoStage>

    <DemoStage
      title="Donut chart"
      description="Parts of a whole with hairline segment gaps on pathLength=100, Display total in the centre, and a value list legend."
      native-html="<div data-chart-donut></div>"
      :html-code="donutHtml"
      :vue-code="donutVue"
      @native-ready="
        (el) =>
          registerNativeCharts('donut', el, [
            { selector: '[data-chart-donut]', options: donutOptions },
          ])
      "
    >
      <template #vue>
        <AeDonutChart
          :title="donutOptions.title"
          :unit="donutOptions.unit"
          :caption="donutOptions.caption"
          :segments="donutOptions.segments!"
        />
      </template>
    </DemoStage>

    <DemoStage
      title="Heat-map calendar"
      description="Daily intensity across weeks using the single-hue sequential scale (--ae-chart-seq-0..4), with focusable day tooltips."
      stacked
      native-html="<div data-chart-heatmap></div>"
      :html-code="heatmapHtml"
      :vue-code="heatmapVue"
      @native-ready="
        (el) =>
          registerNativeCharts('heatmap', el, [
            { selector: '[data-chart-heatmap]', options: heatmapOptions },
          ])
      "
    >
      <template #vue>
        <AeHeatmap
          :title="heatmapOptions.title"
          :value-label="heatmapOptions.valueLabel"
          :cells="heatmapOptions.cells!"
        />
      </template>
    </DemoStage>

    <DemoStage
      title="Empty and loading states"
      description="Default empty copy avoids app-specific wording and loading shows the bars footprint so layout stays stable."
      native-html='<div class="ae-stack"><div data-chart-empty></div><div data-chart-loading></div></div>'
      :html-code="statesHtml"
      :vue-code="statesVue"
      @native-ready="
        (el) =>
          registerNativeCharts('states', el, [
            { selector: '[data-chart-empty]', options: emptyOptions },
            { selector: '[data-chart-loading]', options: loadingOptions },
          ])
      "
    >
      <template #vue>
        <div class="ae-stack">
          <AeChart v-bind="emptyOptions" />
          <AeChart v-bind="loadingOptions" />
        </div>
      </template>
    </DemoStage>
  </ComponentDocFrame>
</template>
