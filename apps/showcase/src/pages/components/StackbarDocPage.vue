<script setup lang="ts">
import "@applied-entropy/styles/charts";
import { stackbarCapacity } from "@applied-entropy/core";
import { AeStackbar, type AeStackbarSegment } from "@applied-entropy/vue";
import { reactive } from "vue";
import ComponentDocFrame from "../../components/ComponentDocFrame.vue";
import DemoStage from "../../components/DemoStage.vue";
import type {
  ApiAttributeRow,
  ApiClassRow,
  ApiEventRow,
  ApiPropRow,
} from "../../components/apiTypes.js";

type Vm = [name: string, vcpu: number, memory: number, storage: number];

interface Cluster {
  name: string;
  capacity: [vcpu: number, memory: number, storage: number];
  vms: Vm[];
}

const clusters: Cluster[] = [
  {
    name: "alpha",
    capacity: [24, 64, 2000],
    vms: [
      ["forgejo", 2, 4, 232],
      ["docker-1", 8, 16, 300],
      ["dns-1", 1, 2, 20],
      ["mail-1", 2, 4, 80],
      ["backup-1", 2, 8, 600],
      ["web-1", 4, 8, 60],
    ],
  },
  {
    name: "bravo",
    capacity: [16, 48, 1000],
    vms: [
      ["docker-2", 8, 16, 300],
      ["db-1", 6, 16, 400],
      ["web-2", 4, 8, 60],
      ["ci-1", 4, 6, 120],
    ],
  },
];

const RESOURCES = [
  { name: "vCPU", unit: "vCPU" },
  { name: "Memory", unit: "GiB" },
  { name: "Storage", unit: "GiB" },
] as const;

interface Bar {
  name: string;
  label: string;
  total: number;
  value: string;
  segments: AeStackbarSegment[];
}

function barsOf(cluster: Cluster): Bar[] {
  return RESOURCES.map(({ name, unit }, r) => {
    const total = cluster.capacity[r]!;
    const segments = cluster.vms.map((vm, i) => {
      const value = vm[r + 1] as number;
      return {
        key: vm[0],
        label: `${vm[0]} · ${value} ${unit} · ${Math.round((value / total) * 100)}% of ${total}`,
        value,
        tone: (i % 8) + 1,
      };
    });
    const { used, over } = stackbarCapacity(
      segments.map((s) => s.value),
      total,
    );
    return {
      name,
      label: `${name} ${used} of ${total}${over ? ", over capacity" : ""}`,
      total,
      value: `${used} / ${total}${over ? ` · ${Math.round((used / total) * 100)}%` : ""}`,
      segments,
    };
  });
}

const cards = clusters.map((cluster) => ({ name: cluster.name, bars: barsOf(cluster) }));
const highlighted = reactive<Record<string, string[]>>({});

const cardsHtml = `<div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 16px">
${cards
  .map(
    (
      card,
    ) => `  <article class="ae-card" data-ae-stackbar-group aria-labelledby="stackbar-${card.name}">
    <header class="ae-card__header"><h3 class="ae-card__title" id="stackbar-${card.name}">Cluster ${card.name}</h3></header>
    <div class="ae-card__body">
      <ul class="ae-stackbars" data-ae-stackbar-table data-category-label="VM">
${card.bars
  .map(
    (bar) => `        <li>
          <span>${bar.name}</span>
          <span class="ae-stackbar" role="group" aria-label="${bar.label}" style="--ae-stackbar-total: ${bar.total}">
${bar.segments.map((s) => `            <span role="img" aria-label="${s.label}" data-key="${s.key}" data-s="${s.tone}" style="--ae-stackbar-w: ${s.value}"></span>`).join("\n")}
          </span>
          <span class="ae-stackbars__value">${bar.value}</span>
        </li>`,
  )
  .join("\n")}
      </ul>
    </div>
  </article>`,
  )
  .join("\n")}
</div>`;

const weightHtml = `<ul class="ae-stackbars">
  <li>
    <span>Hall A</span>
    <span class="ae-stackbar" role="img" aria-label="Hall A: Steam 420 GB, Epic 180 GB, Battle.net 90 GB">
      <span data-s="1" style="--ae-stackbar-w: 420"></span>
      <span data-s="2" style="--ae-stackbar-w: 180"></span>
      <span data-s="3" style="--ae-stackbar-w: 90"></span>
    </span>
    <span class="ae-stackbars__value">690 GB</span>
  </li>
  <li>
    <span>Hall B</span>
    <span class="ae-stackbar" role="img" aria-label="Hall B: Steam 260 GB, Epic 310 GB, Battle.net 40 GB">
      <span data-s="1" style="--ae-stackbar-w: 260"></span>
      <span data-s="2" style="--ae-stackbar-w: 310"></span>
      <span data-s="3" style="--ae-stackbar-w: 40"></span>
    </span>
    <span class="ae-stackbars__value">610 GB</span>
  </li>
</ul>`;

const halls = (
  [
    ["Hall A", 420, 180, 90],
    ["Hall B", 260, 310, 40],
  ] as const
).map(([name, ...values]) => ({
  name,
  value: `${values.reduce((a, b) => a + b, 0)} GB`,
  segments: ["Steam", "Epic", "Battle.net"].map((service, i) => ({
    key: service,
    label: `${service} ${values[i]} GB`,
    value: values[i]!,
  })),
}));

const weightVue = `<AeStackbar
  label="Hall A"
  :segments="[{ key: 'steam', label: 'Steam 420 GB', value: 420 }, ...]"
/>`;

const cardsVue = `<script setup>
const highlighted = ref([]);
</${"script"}>

<ul class="ae-stackbars">
  <li v-for="bar in bars" :key="bar.name">
    <span>{{ bar.name }}</span>
    <AeStackbar
      v-model:highlighted="highlighted"
      :label="\`\${bar.name} \${bar.used} of \${bar.total}\`"
      :total="bar.total"
      :segments="vms.map((vm) => ({ key: vm.name, label: '…', value: vm[bar.name] }))"
    />
    <span class="ae-stackbars__value">{{ bar.used }} / {{ bar.total }}</span>
  </li>
</ul>`;

const propsApi: ApiPropRow[] = [
  {
    name: "segments",
    type: "{ key, label, value, tone? }[]",
    description:
      "One segment per item. key is shared across bars; label is the tooltip and the segment's accessible name; tone 1–8 (--ae-cat-1…8) defaults to the position and repeats after 8, so with more items rely on the gaps, tooltip and highlight, or group the small ones into an “Other” segment.",
  },
  { name: "label", type: "string", description: "Names the bar, e.g. “vCPU 19 of 24”." },
  {
    name: "total",
    type: "number",
    description:
      "Capacity. Segments size against it and the free remainder shows as track; over it, the bar fills, a tick marks capacity and everything past it is hatched. Omit to share the bar by weight.",
  },
  {
    name: "highlighted",
    type: "string[]",
    default: "[]",
    description:
      "v-model. Keys at full strength; the rest dim. Bind one ref to several bars to link them.",
  },
  {
    name: "stacked (AeStackbars) / label (AeStackbarsRow)",
    type: "boolean / string",
    default: "-",
    description: "The list of rows: a label, the bar in the default slot and the value slot.",
  },
];

const eventsApi: ApiEventRow[] = [
  {
    name: "segment-hover",
    payload: "(segment | null)",
    description: "Hover or focus moved to a segment, or left the bar.",
  },
  {
    name: "segment-click",
    payload: "(segment, event: MouseEvent)",
    description: "Segment clicked.",
  },
  {
    name: "update:highlighted",
    payload: "(keys: string[])",
    description: "Hover, focus or Escape changed the highlighted key.",
  },
];

const attributesApi: ApiAttributeRow[] = [
  {
    attribute: "--ae-stackbar-w",
    values: "number",
    description: "On each segment: its weight, or its value when the bar has a total.",
  },
  {
    attribute: "--ae-stackbar-total",
    values: "number",
    description:
      "On .ae-stackbar: size segments against this capacity, CSS only. Omit to fill the bar by weight.",
  },
  {
    attribute: "data-over / --ae-stackbar-cap",
    values: "present / percentage",
    description:
      "Over capacity: tick at --ae-stackbar-cap (total ÷ used), hatched past it. data-ae-stackbar-group and AeStackbar set both; without JS, set them yourself.",
  },
  { attribute: "data-s", values: "1–8", description: "Segment tone (--ae-cat-1…8)." },
  {
    attribute: "data-key + role=img + aria-label",
    values: "string",
    description:
      "Keyed segment: its id across bars, accessible name and tooltip. Keyed bars use role=group with an aria-label; the original role=img bar stays for static use.",
  },
  {
    attribute: "data-ae-stackbar-group",
    values: "present",
    description:
      "On any non-list ancestor (in ae.iife.js): hover or focus highlights a key in every bar inside, one shared tooltip, arrow keys / Home / End rove within a bar, Escape clears. Fires ae:stackbar-highlight { key } (null on clear). createStackbarGroup(el) returns { highlight(keys), update, destroy }.",
  },
  {
    attribute: "data-ae-stackbar-table / data-category-label",
    values: "summary text (default View as table) / first column heading (default Name)",
    description:
      "On a .ae-stackbars list inside a group: adds a disclosure after it with every segment's share, for touch and for reading without hover. Label segments 'name · share'.",
  },
];

const classesApi: ApiClassRow[] = [
  {
    className: ".ae-stackbars",
    description: "List of rows: label, bar, .ae-stackbars__value.",
  },
  {
    className: ".ae-stackbar",
    description: "The bar. 2px gaps between segments; track shows only when sized against a total.",
  },
  { className: ".ae-stackbar__tooltip", description: "The group's shared .ae-tooltip." },
];
</script>

<template>
  <ComponentDocFrame
    title="Stackbar"
    description="Horizontal stacked bars. By weight, segments share the whole bar. Against a capacity, each segment is a share of it and the free remainder shows as track; an over-committed bar fills, with a tick at capacity and the overflow hatched, so colour never carries it alone. Keyed segments inside data-ae-stackbar-group link across bars: hover or focus one VM and it lights in all three bars of the card."
    package-path="@applied-entropy/{styles/charts,core,web,vue}"
    :props-api="propsApi"
    :events-api="eventsApi"
    :attributes-api="attributesApi"
    :classes-api="classesApi"
  >
    <DemoStage
      title="Cluster capacity"
      description="vCPU, Memory and Storage against each Cluster's Capacity, one segment per VM. Cluster bravo is over-committed on vCPU."
      :native-html="cardsHtml"
      :vue-code="cardsVue"
      stacked
    >
      <template #vue>
        <div
          style="
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
            gap: 16px;
          "
        >
          <article
            v-for="card in cards"
            :key="card.name"
            class="ae-card"
            :aria-labelledby="`stackbar-vue-${card.name}`"
          >
            <header class="ae-card__header">
              <h3 :id="`stackbar-vue-${card.name}`" class="ae-card__title">
                Cluster {{ card.name }}
              </h3>
            </header>
            <div class="ae-card__body">
              <ul class="ae-stackbars">
                <li v-for="bar in card.bars" :key="bar.name">
                  <span>{{ bar.name }}</span>
                  <AeStackbar
                    v-model:highlighted="highlighted[card.name]"
                    :label="bar.label"
                    :total="bar.total"
                    :segments="bar.segments"
                  />
                  <span class="ae-stackbars__value">{{ bar.value }}</span>
                </li>
              </ul>
            </div>
          </article>
        </div>
      </template>
    </DemoStage>
    <DemoStage
      title="By weight"
      description="The original static form: role=img with a summary label, segments sharing the whole bar."
      :native-html="weightHtml"
      :vue-code="weightVue"
    >
      <template #vue>
        <ul class="ae-stackbars">
          <li v-for="hall in halls" :key="hall.name">
            <span>{{ hall.name }}</span>
            <AeStackbar :label="hall.name" :segments="hall.segments" />
            <span class="ae-stackbars__value">{{ hall.value }}</span>
          </li>
        </ul>
      </template>
    </DemoStage>
  </ComponentDocFrame>
</template>
