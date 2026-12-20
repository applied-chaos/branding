<script setup lang="ts">
import { useTheme } from "@applied-entropy/vue";
import type { AeInitOptions } from "@applied-entropy/web";
import { computed, inject, useSlots } from "vue";
import { DOC_FOCUS_KEY, familyDocs } from "../registry/components.js";
import ApiTable from "./ApiTable.vue";
import DemoStage from "./DemoStage.vue";
import type {
  ApiAttributeRow,
  ApiClassRow,
  ApiEventRow,
  ApiPropRow,
  ApiSlotRow,
} from "./apiTypes.js";

export interface ComponentDocFrameProps {
  title: string;
  description: string;
  packagePath?: string;
  demoTitle?: string;
  demoDescription?: string;
  nativeHtml?: string;
  htmlCode?: string;
  vueCode?: string;
  nativeInitOptions?: AeInitOptions;
  stacked?: boolean;
  surface?: "default" | "sunken" | "ink";
  propsApi?: ApiPropRow[];
  eventsApi?: ApiEventRow[];
  slotsApi?: ApiSlotRow[];
  attributesApi?: ApiAttributeRow[];
  classesApi?: ApiClassRow[];
}

const props = withDefaults(defineProps<ComponentDocFrameProps>(), {
  packagePath: undefined,
  demoTitle: "Live comparison",
  demoDescription: undefined,
  nativeHtml: undefined,
  htmlCode: undefined,
  vueCode: undefined,
  nativeInitOptions: undefined,
  stacked: false,
  surface: "default",
  propsApi: () => [],
  eventsApi: () => [],
  slotsApi: () => [],
  attributesApi: () => [],
  classesApi: () => [],
});

const slots = useSlots();
const focus = inject(DOC_FOCUS_KEY, undefined);
const focused = computed(() => (focus?.value?.anchor ? focus.value : undefined));
const related = computed(() =>
  focused.value ? familyDocs(focused.value.page).filter((doc) => doc !== focused.value) : [],
);
const { isDark, toggleTheme } = useTheme();

const hasApiContent = computed(
  () =>
    props.propsApi.length > 0 ||
    props.eventsApi.length > 0 ||
    props.slotsApi.length > 0 ||
    props.attributesApi.length > 0 ||
    props.classesApi.length > 0 ||
    Boolean(
      slots.api || slots.props || slots.events || slots.slots || slots.attributes || slots.classes,
    ),
);
</script>

<template>
  <article class="sc-doc">
    <header class="sc-doc__header">
      <div class="sc-doc__head-row">
        <h1>{{ focused?.name ?? title }}</h1>
        <button
          type="button"
          class="ae-btn ae-btn--ghost ae-btn--sm"
          data-doc-theme-toggle
          :aria-pressed="isDark ? 'true' : 'false'"
          @click="toggleTheme()"
        >
          <i class="ae-i ae-i--sm" :class="isDark ? 'ae-i-sun' : 'ae-i-moon'" aria-hidden="true" />
          <span>{{ isDark ? "Light theme" : "Dark theme" }}</span>
        </button>
      </div>
      <p v-if="!focused" class="ae-lead sc-doc__lead">{{ description }}</p>
      <p v-if="packagePath" class="sc-doc__meta">
        Package entrypoint: <code>{{ packagePath }}</code>
      </p>
    </header>

    <div class="sc-doc__stages">
      <DemoStage
        v-if="nativeHtml !== undefined"
        :title="demoTitle"
        :description="demoDescription"
        :native-html="nativeHtml"
        :html-code="htmlCode"
        :vue-code="vueCode"
        :native-init-options="nativeInitOptions"
        :stacked="stacked"
        :surface="surface"
      >
        <template v-if="$slots.controls" #controls>
          <slot name="controls" />
        </template>
        <template #vue>
          <slot name="vue" />
        </template>
      </DemoStage>
      <slot />
    </div>

    <section v-if="related.length > 0" class="sc-doc__related" aria-labelledby="sc-related">
      <h2 id="sc-related">Related components</h2>
      <div class="ae-cluster">
        <a
          v-for="doc in related"
          :key="doc.slug"
          class="ae-btn ae-btn--secondary ae-btn--sm"
          :href="`#/components/${doc.slug}`"
        >
          {{ doc.name }}
        </a>
      </div>
    </section>

    <section v-if="hasApiContent" class="sc-doc__api" aria-label="API reference">
      <h2>API reference</h2>
      <slot name="api">
        <ApiTable
          :props-api="propsApi"
          :events-api="eventsApi"
          :slots-api="slotsApi"
          :attributes-api="attributesApi"
          :classes-api="classesApi"
        >
          <template v-if="$slots.props" #props><slot name="props" /></template>
          <template v-if="$slots.events" #events><slot name="events" /></template>
          <template v-if="$slots.slots" #slots><slot name="slots" /></template>
          <template v-if="$slots.attributes" #attributes><slot name="attributes" /></template>
          <template v-if="$slots.classes" #classes><slot name="classes" /></template>
        </ApiTable>
      </slot>
    </section>
  </article>
</template>
