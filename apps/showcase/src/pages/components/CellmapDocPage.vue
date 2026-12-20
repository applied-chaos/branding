<script setup lang="ts">
import { cellmapLevel, summariseCellmapBlocks, type AeCellmapTone } from "@applied-entropy/core";
import { AeCellmap, type AeCellmapCell, type AeCellmapLegendItem } from "@applied-entropy/vue";
import ComponentDocFrame from "../../components/ComponentDocFrame.vue";
import DemoStage from "../../components/DemoStage.vue";
import type {
  ApiAttributeRow,
  ApiClassRow,
  ApiEventRow,
  ApiPropRow,
} from "../../components/apiTypes.js";

const escapeHtml = (text: string): string =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function nativeHtml(
  id: string,
  caption: string,
  cells: AeCellmapCell[],
  legend: AeCellmapLegendItem[],
): string {
  const legendHtml = legend
    .map((item) => {
      const attr =
        item.tone !== undefined ? `data-tone="${item.tone}"` : `data-level="${item.level}"`;
      return `    <li class="ae-cellmap__legend-item" ${attr}><span class="ae-cellmap__swatch" aria-hidden="true"></span>${item.label} <span class="ae-cellmap__count">${item.count}</span></li>`;
    })
    .join("\n");
  const cellsHtml = cells
    .map((cell) => {
      const attr =
        cell.fill !== undefined
          ? `data-level="${cellmapLevel(cell.fill)}"`
          : `data-tone="${cell.tone ?? "free"}"`;
      const text = `<span class="ae-visually-hidden">${escapeHtml(cell.label)}</span>`;
      const inner = cell.href
        ? `<a class="ae-cellmap__link" href="${cell.href}">${text}</a>`
        : text;
      return `    <li class="ae-cellmap__cell" data-key="${cell.key}" ${attr}>${inner}</li>`;
    })
    .join("\n");
  return `<figure class="ae-cellmap" data-ae-cellmap style="--ae-cellmap-cols: 16" aria-labelledby="${id}">
  <figcaption id="${id}" class="ae-cellmap__caption">${caption}</figcaption>
  <ul class="ae-cellmap__legend" role="list">
${legendHtml}
  </ul>
  <ol class="ae-cellmap__grid" role="list">
${cellsHtml}
  </ol>
</figure>`;
}

// /24 address map
const roles = new Map<number, [AeCellmapTone, string]>([
  [0, ["reserved", "Network address"]],
  [1, [1, "Gateway"]],
  [12, [2, "VM web-1"]],
  [21, [2, "VM web-2"]],
  [30, [2, "VM docker-1"]],
  [53, [2, "VM dns-1"]],
  [61, [2, "VM mail-1"]],
  [70, [2, "VM backup-1"]],
  [200, [3, "Service endpoint postgres:5432"]],
  [255, ["reserved", "Broadcast address"]],
]);
for (let i = 240; i <= 254; i++) roles.set(i, ["reserved", "DHCP range"]);

const addressCells: AeCellmapCell[] = Array.from({ length: 256 }, (_, i) => {
  const [tone, role] = roles.get(i) ?? ["free", "Free"];
  return {
    key: `10.20.0.${i}`,
    label: `10.20.0.${i} · ${role}`,
    tone,
    href: tone === 2 ? `#cellmap-vm-${i}` : undefined,
  };
});
const addressLegend = (
  [
    [1, "Gateway"],
    [2, "VM"],
    [3, "Service endpoint"],
    ["reserved", "Reserved"],
    ["free", "Free"],
  ] as const
).map(([tone, label]) => ({
  tone,
  label,
  count: addressCells.filter((c) => c.tone === tone).length,
}));
const addressCaption = "10.20.0.0/24 · 8 used, 231 free";

// /16 block summary: each cell is one /24
const usedPerBlock = [214, 96, 40, 255, 12, 0, 180, 64, 3, 0, 128, 22];
const used = usedPerBlock.flatMap((n, block) =>
  Array.from({ length: n }, (_, i) => block * 256 + i + 1),
);
const blockCells: AeCellmapCell[] = summariseCellmapBlocks(used, 65536, 256).map((b) => ({
  key: `10.20.${b.index}.0/24`,
  label: `10.20.${b.index}.0/24 · ${b.used} of ${b.size} used`,
  fill: b.fill,
  href: b.used > 0 ? `#cellmap-net-${b.index}` : undefined,
}));
const blockLegend = (
  [
    [0, "Empty"],
    [1, "Up to 25%"],
    [2, "Up to 50%"],
    [3, "Up to 75%"],
    [4, "Over 75%"],
  ] as const
).map(([level, label]) => ({
  level,
  label,
  count: blockCells.filter((c) => cellmapLevel(c.fill ?? 0) === level).length,
}));
const blockCaption = `10.20.0.0/16 · ${used.length.toLocaleString("en-GB")} addresses used across ${usedPerBlock.filter(Boolean).length} /24s`;

const addressHtml = nativeHtml("cellmap-address-cap", addressCaption, addressCells, addressLegend);
const blockHtml = nativeHtml("cellmap-block-cap", blockCaption, blockCells, blockLegend);

const addressCode = `<figure class="ae-cellmap" data-ae-cellmap style="--ae-cellmap-cols: 16" aria-labelledby="cellmap-address-cap">
  <figcaption id="cellmap-address-cap" class="ae-cellmap__caption">10.20.0.0/24 · 8 used, 231 free</figcaption>
  <ul class="ae-cellmap__legend" role="list">
    <li class="ae-cellmap__legend-item" data-tone="1"><span class="ae-cellmap__swatch" aria-hidden="true"></span>Gateway <span class="ae-cellmap__count">1</span></li>
    <li class="ae-cellmap__legend-item" data-tone="2"><span class="ae-cellmap__swatch" aria-hidden="true"></span>VM <span class="ae-cellmap__count">6</span></li>
    <li class="ae-cellmap__legend-item" data-tone="free"><span class="ae-cellmap__swatch" aria-hidden="true"></span>Free <span class="ae-cellmap__count">231</span></li>
  </ul>
  <ol class="ae-cellmap__grid" role="list">
    <li class="ae-cellmap__cell" data-key="10.20.0.0" data-tone="reserved"><span class="ae-visually-hidden">10.20.0.0 · Network address</span></li>
    <li class="ae-cellmap__cell" data-key="10.20.0.1" data-tone="1"><span class="ae-visually-hidden">10.20.0.1 · Gateway</span></li>
    <li class="ae-cellmap__cell" data-key="10.20.0.2" data-tone="free"><span class="ae-visually-hidden">10.20.0.2 · Free</span></li>
    <li class="ae-cellmap__cell" data-key="10.20.0.12" data-tone="2"><a class="ae-cellmap__link" href="#vm-web-1"><span class="ae-visually-hidden">10.20.0.12 · VM web-1</span></a></li>
    <!-- one <li> per address, 256 in all -->
  </ol>
</figure>`;

const blockCode = `<figure class="ae-cellmap" data-ae-cellmap style="--ae-cellmap-cols: 16" aria-labelledby="cellmap-block-cap">
  <figcaption id="cellmap-block-cap" class="ae-cellmap__caption">10.20.0.0/16 · addresses used per /24</figcaption>
  <ul class="ae-cellmap__legend" role="list">
    <li class="ae-cellmap__legend-item" data-level="0"><span class="ae-cellmap__swatch" aria-hidden="true"></span>Empty <span class="ae-cellmap__count">246</span></li>
    <li class="ae-cellmap__legend-item" data-level="4"><span class="ae-cellmap__swatch" aria-hidden="true"></span>Over 75% <span class="ae-cellmap__count">2</span></li>
  </ul>
  <ol class="ae-cellmap__grid" role="list">
    <li class="ae-cellmap__cell" data-key="10.20.0.0/24" data-level="4"><a class="ae-cellmap__link" href="#net-0"><span class="ae-visually-hidden">10.20.0.0/24 · 214 of 256 used</span></a></li>
    <li class="ae-cellmap__cell" data-key="10.20.5.0/24" data-level="0"><span class="ae-visually-hidden">10.20.5.0/24 · 0 of 256 used</span></li>
    <!-- one <li> per /24, 256 in all -->
  </ol>
</figure>`;

const addressVue = `<AeCellmap
  caption="10.20.0.0/24 · 8 used, 231 free"
  :cells="cells"
  :legend="[{ tone: 1, label: 'Gateway' }, { tone: 2, label: 'VM' }, ...]"
  :highlighted="hoveredRow ? [hoveredRow.address] : []"
  @cell-hover="(cell) => ..."
/>`;
const blockVue = `<AeCellmap
  :caption="caption"
  :cells="summariseCellmapBlocks(used, 65536, 256).map((b) => ({ key, label, fill: b.fill }))"
  :legend="[{ level: 0, label: 'Empty', count }, ...]"
/>`;

const propsApi: ApiPropRow[] = [
  {
    name: "cells",
    type: "{ key, label, tone?, fill?, href?, to? }[]",
    description:
      "One square per entry, in reading order. tone: 1–6 (categorical, --ae-cat-1…6) | 'free' (default) | 'reserved' (hatched). fill (0–1) shows a block's level step instead. href / to make the cell a focusable link. label is the tooltip and the cell's screen-reader text.",
  },
  {
    name: "columns",
    type: "number",
    default: "16",
    description: "Columns; cells size from the container width, never under 10px.",
  },
  {
    name: "caption",
    type: "string",
    description: "Visible <figcaption> that names the figure; put the summary here.",
  },
  {
    name: "legend",
    type: "{ label, tone?, level?, count? }[]",
    default: "[]",
    description:
      "Legend above the grid. count defaults to the number of cells with that tone. Hovering an item dims the other cells.",
  },
  {
    name: "highlighted",
    type: "string[]",
    default: "[]",
    description:
      "Cell keys kept at full strength while the rest dim, e.g. for the hovered table row.",
  },
];

const eventsApi: ApiEventRow[] = [
  {
    name: "cell-click",
    payload: "(cell, event: MouseEvent)",
    description: "Any cell clicked, link or not.",
  },
  {
    name: "cell-hover",
    payload: "(cell | null)",
    description: "Hover or focus moved to a cell, or left the grid.",
  },
];

const attributesApi: ApiAttributeRow[] = [
  {
    attribute: "data-ae-cellmap",
    values: "present",
    description:
      "init() adds the shared tooltip (in ae.iife.js). createCellmap(el) returns { highlight(keys), destroy }.",
  },
  {
    attribute: "--ae-cellmap-cols",
    values: "number (16)",
    description: "Inline custom property on .ae-cellmap.",
  },
  {
    attribute: "data-tone",
    values: "1–6 | free | reserved",
    description: "On cells and legend items; colours both.",
  },
  {
    attribute: "data-level",
    values: "0–4",
    description: "Fill step for block cells and legend items (core cellmapLevel(fill)).",
  },
  { attribute: "data-key", values: "string", description: "Cell id used by highlight()." },
  {
    attribute: "data-highlight / data-highlighted",
    values: "present",
    description: "Set by highlight(): cells without data-highlighted dim to 20%.",
  },
];

const classesApi: ApiClassRow[] = [
  { className: ".ae-cellmap", description: "<figure> wrapper: caption, legend, grid." },
  { className: ".ae-cellmap__caption", description: "Summary line; names the figure." },
  {
    className: ".ae-cellmap__legend / __legend-item / __swatch / __count",
    description: "Legend with counts; colour is never the only carrier.",
  },
  {
    className: ".ae-cellmap__grid",
    description:
      "<ol role=list> of cells, last in the figure so screen readers hear the summary first and can skip the list.",
  },
  {
    className: ".ae-cellmap__cell",
    description: "Square cell; holds .ae-visually-hidden text or one .ae-cellmap__link.",
  },
  {
    className: ".ae-cellmap__link",
    description: "Fills the cell; the only focusable part, with the cyan focus ring.",
  },
];
</script>

<template>
  <ComponentDocFrame
    title="Cellmap"
    description="A compact grid of small squares, one per item or per block of items, coloured by category: an address map for a Virtual network, Host slots, storage extents. The caption and legend counts carry the summary; each cell has a tooltip and screen-reader text, and only linked cells take focus. Cells are 15–20px in a 340px column, below the 24px target size, so offer the same links elsewhere (the neighbouring table)."
    package-path="@applied-entropy/{styles,core,web,vue}"
    :props-api="propsApi"
    :events-api="eventsApi"
    :attributes-api="attributesApi"
    :classes-api="classesApi"
  >
    <DemoStage
      title="Address map (/24)"
      description="256 addresses: Gateway .1, six VMs (linked), a Service endpoint at .200, and the network, broadcast and DHCP range (.240–.254) reserved."
      :native-html="addressHtml"
      :html-code="addressCode"
      :vue-code="addressVue"
    >
      <template #vue>
        <AeCellmap :caption="addressCaption" :cells="addressCells" :legend="addressLegend" />
      </template>
    </DemoStage>
    <DemoStage
      title="Block summary (/16)"
      description="Each cell is a /24 shaded by how full it is, from summariseCellmapBlocks(used, 65536, 256)."
      :native-html="blockHtml"
      :html-code="blockCode"
      :vue-code="blockVue"
    >
      <template #vue>
        <AeCellmap :caption="blockCaption" :cells="blockCells" :legend="blockLegend" />
      </template>
    </DemoStage>
  </ComponentDocFrame>
</template>
