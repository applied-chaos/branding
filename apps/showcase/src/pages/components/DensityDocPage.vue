<script setup lang="ts">
import {
  AeButton,
  AeCard,
  AeField,
  AeInput,
  AeSelect,
  AeStat,
  AeStats,
  AeSteps,
  AeTable,
  type AeStep,
} from "@applied-entropy/vue";
import ComponentDocFrame from "../../components/ComponentDocFrame.vue";
import DemoStage from "../../components/DemoStage.vue";
import type { ApiAttributeRow, ApiClassRow, ApiPropRow } from "../../components/apiTypes.js";

const densities = ["standard", "compact"] as const;

const columns = [
  { key: "name", label: "Provisioner", rowHeader: true },
  { key: "node", label: "Node" },
  { key: "address", label: "Address" },
  { key: "vms", label: "VMs", numeric: true },
];
const rows = [
  { name: "pve-builder", node: "severn", address: "10.20.0.11", vms: 14 },
  { name: "lab-images", node: "avon", address: "10.20.0.12", vms: 6 },
  { name: "edge-kiosk", node: "wye", address: "10.20.0.31", vms: 3 },
  { name: "ci-runners", node: "severn", address: "10.20.0.14", vms: 22 },
];
const pools = [
  { value: "fast", label: "NVMe (fast)" },
  { value: "bulk", label: "HDD (bulk)" },
];
const steps: AeStep[] = [
  { title: "Pick a node", state: "complete" },
  { title: "Network", state: "current" },
  { title: "Review", state: "upcoming" },
];

function sample(density: string): string {
  const rowsHtml = rows
    .map(
      (r) =>
        `<tr><th scope="row">${r.name}</th><td>${r.node}</td><td>${r.address}</td><td class="ae-table__num">${r.vms}</td></tr>`,
    )
    .join("");
  return `<div data-density="${density}" class="ae-stack">
  <header class="ae-page-header">
    <div class="ae-page-header__main">
      <div class="ae-page-header__heading">
        <h3 class="ae-page-header__title">Provisioners</h3>
        <div class="ae-page-header__meta"><span>${density === "compact" ? "Compact" : "Standard"} density</span></div>
      </div>
      <div class="ae-page-header__actions">
        <button class="ae-btn ae-btn--ghost" type="button">Export</button>
        <button class="ae-btn ae-btn--primary" type="button">Add Provisioner</button>
      </div>
    </div>
  </header>
  <dl class="ae-stats" aria-label="Fleet (${density})">
    <div class="ae-stat"><dt class="ae-stat__label">Nodes</dt><dd class="ae-stat__value">3</dd></div>
    <div class="ae-stat"><dt class="ae-stat__label">VMs</dt><dd class="ae-stat__value">45</dd></div>
  </dl>
  <div class="ae-table-wrap">
    <table class="ae-table">
      <thead><tr><th scope="col">Provisioner</th><th scope="col">Node</th><th scope="col">Address</th><th scope="col" class="ae-table__num">VMs</th></tr></thead>
      <tbody>${rowsHtml}</tbody>
    </table>
  </div>
  <div class="ae-field">
    <label class="ae-label" for="dn-host-${density}">Hostname</label>
    <input class="ae-input" id="dn-host-${density}" value="pve-builder" />
    <p class="ae-help">Lowercase letters, digits and hyphens.</p>
  </div>
</div>`;
}

const nativeHtml = `<div class="sc-density-compare">
${densities.map(sample).join("\n")}
</div>`;

const htmlCode = `<!-- Whole page: -->
<html lang="en-GB" data-density="compact">

<!-- Or one app frame: -->
<div class="ae-app" data-density="compact">…</div>`;

const vueCode = `<AeAppShell density="compact" title="Midgar">
  …
</AeAppShell>`;

const propsApi: ApiPropRow[] = [
  {
    name: "density (AeAppShell)",
    type: '"standard" | "compact"',
    default: '"standard"',
    description: 'Sets data-density="compact" on the .ae-app root.',
  },
];

const attributesApi: ApiAttributeRow[] = [
  {
    attribute: "data-density",
    values: '"compact"',
    description:
      "On <html> or any container (usually .ae-app). Overrides the app type, spacing, control, row and card tokens for everything inside it.",
  },
];

const classesApi: ApiClassRow[] = [
  {
    className: "--ae-text-control / --ae-text-ui-label / --ae-text-card",
    description:
      "Button and table text, field labels, card titles: 14.5 / 13.5 / 17px, compact 13.5 / 12.5 / 15px.",
  },
  {
    className: "--ae-control-pad-y / --ae-item-height / --ae-row-height / --ae-cell-pad-x",
    description: "Input padding, menu and nav item height, table row height and cell padding.",
  },
];
</script>

<template>
  <ComponentDocFrame
    title="Density"
    description="Compact density tightens app type, controls, rows and spacing for dense operator screens. One attribute, opt-in per app; nothing goes below 12px or a 24px target."
    package-path="@applied-entropy/styles · @applied-entropy/vue"
    :props-api="propsApi"
    :attributes-api="attributesApi"
    :classes-api="classesApi"
  >
    <DemoStage
      title="Standard and compact"
      description="The same screen at each density. Compact suits tables of VMs, dashboards and wizards; leave sign-in, settings and marketing pages standard."
      :native-html="nativeHtml"
      :html-code="htmlCode"
      :vue-code="vueCode"
      stacked
    >
      <template #vue>
        <div class="sc-density-compare">
          <div v-for="d in densities" :key="d" :data-density="d" class="ae-stack">
            <AeCard :title="d === 'compact' ? 'Compact' : 'Standard'">
              <AeStats :label="`Fleet (${d}, Vue)`">
                <AeStat label="Nodes" :value="3" />
                <AeStat label="VMs" :value="45" />
              </AeStats>
            </AeCard>
            <AeTable
              :columns="columns"
              :rows="rows"
              row-key="name"
              :label="`Provisioners (${d})`"
            />
            <AeSteps :steps="steps" :label="`New VM (${d})`" />
            <AeField
              label="Hostname"
              :for="`dv-host-${d}`"
              hint="Lowercase letters, digits and hyphens."
            >
              <AeInput :id="`dv-host-${d}`" model-value="pve-builder" />
            </AeField>
            <AeField label="Storage pool" :for="`dv-pool-${d}`">
              <AeSelect :id="`dv-pool-${d}`" :options="pools" model-value="fast" />
            </AeField>
            <div class="ae-cluster">
              <AeButton variant="primary">Create VM</AeButton>
              <AeButton variant="ghost">Cancel</AeButton>
              <AeButton variant="ghost" size="sm">Small</AeButton>
            </div>
          </div>
        </div>
      </template>
    </DemoStage>
  </ComponentDocFrame>
</template>

<style scoped>
:deep(.sc-density-compare) {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 420px), 1fr));
  gap: var(--ae-space-6);
  align-items: start;
}
</style>
