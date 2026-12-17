<script setup lang="ts">
import { AeTracer } from "@applied-entropy/vue";
import { computed, ref } from "vue";
import ComponentDocFrame from "../../components/ComponentDocFrame.vue";
import type { ApiAttributeRow, ApiClassRow, ApiPropRow } from "../../components/apiTypes.js";

const label = ref("Workspace ready");

const nativeHtml = computed(
  () => `<span class="ae-tracer" data-ae-tracer>${escapeHtml(label.value)}</span>`,
);

const vueCode = computed(
  () =>
    `<script setup lang="ts">\nimport { AeTracer } from "@applied-entropy/vue";\n</` +
    `script>\n\n<template>\n  <AeTracer label="${escapeAttr(label.value)}" />\n</template>`,
);

const propsApi: ApiPropRow[] = [
  {
    name: "label",
    type: "string",
    default: '"Applied Entropy"',
    description: "Text displayed inside the tracer status badge.",
  },
];

const attributesApi: ApiAttributeRow[] = [
  {
    attribute: "data-ae-tracer",
    description: "Opts an element into Native Helpers tracer initialisation via init().",
  },
  {
    attribute: "data-ae-init",
    values: '"1"',
    description: "Applied automatically by init() to guarantee idempotent setup.",
  },
];

const classesApi: ApiClassRow[] = [
  {
    className: ".ae-tracer",
    description: "Core Styles verification badge using --ae-* tokens inside @layer ae.components.",
  },
];

function escapeHtml(value: string): string {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

function escapeAttr(value: string): string {
  return escapeHtml(value).replaceAll('"', "&quot;");
}
</script>

<template>
  <ComponentDocFrame
    title="Tracer"
    description="End-to-end verification primitive confirming Core Styles layers, Native Helpers init(), and self-contained Vue Components render identically side by side."
    package-path="@applied-entropy/vue · @applied-entropy/web"
    demo-title="Side-by-side parity"
    demo-description="Edit the label below to update both the Native Helpers HTML fragment (mounted with init()) and the self-contained Vue Component simultaneously."
    :native-html="nativeHtml"
    :vue-code="vueCode"
    :props-api="propsApi"
    :attributes-api="attributesApi"
    :classes-api="classesApi"
  >
    <template #controls>
      <label for="tracer-label-input" style="font-weight: 600">Label</label>
      <input
        id="tracer-label-input"
        v-model="label"
        type="text"
        class="sc-input"
        style="max-width: 240px"
      />
    </template>

    <template #vue>
      <AeTracer :label="label" />
    </template>
  </ComponentDocFrame>
</template>
