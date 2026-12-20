<script setup lang="ts">
import ComponentDocFrame from "../../components/ComponentDocFrame.vue";
import DemoStage from "../../components/DemoStage.vue";
import type { ApiAttributeRow, ApiPropRow } from "../../components/apiTypes.js";

const densities = ["standard", "compact"] as const;

const prose = (density: string) => `<div data-density="${density}" class="ae-prose">
  <h3>${density === "compact" ? "Compact" : "Standard"}</h3>
  <p>Provisioners build VMs on a node from a template. Each one keeps its own image cache, so the first build on a new node is slower.</p>
  <p class="ae-help">Help text and labels stay at their usual sizes.</p>
</div>`;

const nativeHtml = `<div class="sc-density-compare">
${densities.map(prose).join("\n")}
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
      "On <html> or any container (usually .ae-app). Body and prose text (--ae-text-body, 17px) render at the UI size (--ae-text-ui, 15px). Nothing else changes.",
  },
];
</script>

<template>
  <ComponentDocFrame
    title="Density"
    description="Compact density sets prose and body text to the UI size, so paragraphs in app chrome match the controls around them. Use it in apps; leave content and marketing pages standard."
    package-path="@applied-entropy/styles · @applied-entropy/vue"
    :props-api="propsApi"
    :attributes-api="attributesApi"
  >
    <DemoStage
      title="Standard and compact"
      description="The same prose at each density."
      :native-html="nativeHtml"
      :html-code="htmlCode"
      :vue-code="vueCode"
      stacked
    >
      <template #vue>
        <div class="sc-density-compare">
          <div v-for="d in densities" :key="d" :data-density="d" class="ae-prose">
            <h3>{{ d === "compact" ? "Compact" : "Standard" }}</h3>
            <p>
              Provisioners build VMs on a node from a template. Each one keeps its own image cache,
              so the first build on a new node is slower.
            </p>
            <p class="ae-help">Help text and labels stay at their usual sizes.</p>
          </div>
        </div>
      </template>
    </DemoStage>
  </ComponentDocFrame>
</template>

<style scoped>
:deep(.sc-density-compare) {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 320px), 1fr));
  gap: var(--ae-space-6);
  align-items: start;
}
</style>
