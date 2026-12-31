<script setup lang="ts">
import {
  AeCheckbox,
  AeChoiceCard,
  AeChoiceGrid,
  AeField,
  AeFieldset,
  AeFormGrid,
  AeRadio,
  AeRange,
  AeSegmented,
  AeSwitch,
  useCheckAll,
} from "@applied-entropy/vue";
import { ref } from "vue";
import ComponentDocFrame from "../../components/ComponentDocFrame.vue";
import DemoStage from "../../components/DemoStage.vue";
import type {
  ApiAttributeRow,
  ApiClassRow,
  ApiEventRow,
  ApiPropRow,
  ApiSlotRow,
} from "../../components/apiTypes.js";

const allServices = ["Steam", "Epic Games", "Battle.net"] as const;
const selectedServices = ref<string[]>(["Steam"]);
const { allChecked, indeterminate, toggleAll } = useCheckAll(allServices, selectedServices);

const slice = ref<string | number>("1");
const prefill = ref(true);
const throttle = ref(true);
const cacheMode = ref<string | number>("mono");
const timeRange = ref("24h");
const cacheSize = ref(6);

const checkAllNativeHtml = `<div class="ae-form-grid ae-form-grid--2">
  <fieldset class="ae-fieldset">
    <legend class="ae-legend">Services to cache</legend>
    <div class="ae-check-group" id="sc-svc-grp">
      <label class="ae-check"><input type="checkbox" data-ae-check-all="sc-svc-grp"> All services</label>
      <label class="ae-check" style="margin-left:24px"><input type="checkbox" checked> Steam</label>
      <label class="ae-check" style="margin-left:24px"><input type="checkbox"> Epic Games</label>
      <label class="ae-check" style="margin-left:24px"><input type="checkbox"> Battle.net</label>
    </div>
  </fieldset>
  <fieldset class="ae-fieldset">
    <legend class="ae-legend">Slice size</legend>
    <div class="ae-check-group">
      <label class="ae-radio"><input type="radio" name="sc-slice" value="1" checked> 1 MB</label>
      <label class="ae-radio"><input type="radio" name="sc-slice" value="4"> 4 MB</label>
      <label class="ae-radio"><input type="radio" name="sc-slice" value="8"> 8 MB</label>
    </div>
  </fieldset>
</div>`;

const checkAllVueCode = `const { allChecked, indeterminate, toggleAll } = useCheckAll(allServices, selectedServices);

<AeFieldset legend="Services to cache">
  <div class="ae-check-group">
    <AeCheckbox :model-value="allChecked" :indeterminate="indeterminate" label="All services" @update:model-value="toggleAll()" />
    <AeCheckbox v-for="svc in allServices" :key="svc" v-model="selectedServices" :value="svc" :label="svc" style="margin-left: 24px" />
  </div>
</AeFieldset>`;

const switchChoiceNativeHtml = `<div class="ae-stack">
  <div class="ae-check-group">
    <label class="ae-switch"><input type="checkbox" role="switch" checked> Prefill overnight</label>
    <label class="ae-switch ae-switch--spread">
      <input type="checkbox" role="switch" checked>
      <span class="ae-switch__text">Throttle during events<span class="ae-help">Cap each client at 100 Mbit/s while doors are open.</span></span>
    </label>
  </div>
  <fieldset class="ae-fieldset">
    <legend class="ae-legend">Cache mode</legend>
    <div class="ae-choice-grid">
      <label class="ae-choice-card">
        <input type="radio" name="sc-mode" value="mono" checked>
        <span class="ae-choice-card__title">Monolithic</span>
        <span class="ae-choice-card__desc">One container for every service.</span>
        <span class="ae-choice-card__meta">Up to 2 Gbit/s</span>
      </label>
      <label class="ae-choice-card">
        <input type="radio" name="sc-mode" value="sni">
        <span class="ae-choice-card__title">Sniproxy</span>
        <span class="ae-choice-card__desc">Passes HTTPS through untouched.</span>
        <span class="ae-choice-card__meta">No disk needed</span>
      </label>
    </div>
  </fieldset>
</div>`;

const switchChoiceVueCode = `<AeSwitch v-model="prefill" label="Prefill overnight" />
<AeSwitch v-model="throttle" spread label="Throttle during events" description="Cap each client at 100 Mbit/s while doors are open." />

<AeFieldset legend="Cache mode">
  <AeChoiceGrid>
    <AeChoiceCard v-model="cacheMode" name="vue-mode" value="mono" title="Monolithic" description="One container for every service." meta="Up to 2 Gbit/s" />
    <AeChoiceCard v-model="cacheMode" name="vue-mode" value="sni" title="Sniproxy" description="Passes HTTPS through untouched." meta="No disk needed" />
  </AeChoiceGrid>
</AeFieldset>`;

const segmentedRangeNativeHtml = `<div class="ae-form-grid ae-form-grid--2">
  <div class="ae-field">
    <span class="ae-label" id="sc-seg-l">Time range</span>
    <div class="ae-segmented ae-segmented--block" role="radiogroup" aria-labelledby="sc-seg-l">
      <label><input type="radio" name="sc-seg" value="1h"> 1 h</label>
      <label><input type="radio" name="sc-seg" value="24h" checked> 24 h</label>
      <label><input type="radio" name="sc-seg" value="7d"> 7 d</label>
    </div>
  </div>
  <div class="ae-field">
    <label class="ae-label" for="sc-rg">Cache size</label>
    <div class="ae-range-row">
      <input class="ae-range" id="sc-rg" type="range" min="1" max="16" value="6" data-unit="TB">
      <output class="ae-range__value" for="sc-rg"></output>
    </div>
    <div class="ae-range__scale" aria-hidden="true"><span>1 TB</span><span>16 TB</span></div>
  </div>
</div>`;

const segmentedRangeVueCode = `<AeFormGrid :columns="2">
  <AeField label="Time range" label-tag="span">
    <AeSegmented
      v-model="timeRange"
      block
      :options="[
        { value: '1h', label: '1 h' },
        { value: '24h', label: '24 h' },
        { value: '7d', label: '7 d' },
      ]"
    />
  </AeField>
  <AeField label="Cache size">
    <AeRange v-model="cacheSize" :min="1" :max="16" unit="TB" show-scale />
  </AeField>
</AeFormGrid>`;

const propsApi: ApiPropRow[] = [
  {
    name: "AeCheckbox: indeterminate",
    type: "boolean",
    default: "false",
    description: "Sets the DOM indeterminate property for mixed parent/child groups.",
  },
  {
    name: "AeSwitch: spread",
    type: "boolean",
    default: "false",
    description: "Full-width settings row placing the switch on the trailing edge.",
  },
  {
    name: "AeChoiceCard: type / title / description / meta",
    type: "'radio' | 'checkbox' / string",
    description: "Card target wrapping a real radio or checkbox input.",
  },
  {
    name: "AeSegmented: options / block",
    type: "AeSegmentedOption[] / boolean",
    description: "Mutually exclusive radio group rendered inside a sunken track.",
  },
  {
    name: "AeRange: min / max / step / unit / showScale",
    type: "number / string / boolean",
    description:
      "Native range slider with live track fill, tabular output value, and optional scale.",
  },
  {
    name: "AeCheckGroup",
    type: "component",
    default: "-",
    description: "Wraps a set of AeCheckbox or AeRadio in ae-check-group.",
  },
];

const eventsApi: ApiEventRow[] = [
  {
    name: "update:modelValue",
    payload: "boolean | string | number | Array",
    description: "Reactive defineModel binding across all selection and range controls.",
  },
  {
    name: "ae:check-all (Native)",
    payload: "CustomEvent<AeCheckAllState>",
    description: "Dispatched when a data-ae-check-all master or child checkbox changes.",
  },
];

const slotsApi: ApiSlotRow[] = [
  {
    name: "AeCheckbox / AeRadio / AeSwitch: default / description",
    description: "Custom label and secondary help text.",
  },
  {
    name: "AeChoiceCard: title / description / body / meta / default",
    description: "Structured card copy and custom content.",
  },
];

const attributesApi: ApiAttributeRow[] = [
  {
    attribute: 'data-ae-check-all="group-id"',
    description: "Links a master checkbox to all enabled checkboxes inside the target group.",
  },
  {
    attribute: "data-ae-indeterminate",
    description: "Initialises a standalone checkbox in its indeterminate visual state.",
  },
  {
    attribute: "data-unit",
    description: "Appends a unit label when Native Helpers formats a range output element.",
  },
];

const classesApi: ApiClassRow[] = [
  {
    className: ".ae-check / .ae-radio / .ae-check-group",
    description: "Checkbox and radio labels plus vertical or inline (--inline) groups.",
  },
  {
    className: ".ae-switch / .ae-switch--spread",
    description: "Pill switch control and settings-row spread variant.",
  },
  {
    className: ".ae-choice-grid / .ae-choice-card",
    description: "Responsive selection card grid and radio/checkbox cards.",
  },
  {
    className: ".ae-segmented / .ae-segmented--block",
    description: "Inline or full-width segmented radio group.",
  },
  {
    className: ".ae-range / .ae-range-row / .ae-range__value / .ae-range__scale",
    description: "Range slider track, output value, and min/max scale.",
  },
];
</script>

<template>
  <ComponentDocFrame
    title="Choices, switches and range"
    description="Native checkboxes, radios, switches, choice cards, segmented controls, and range sliders. Every control preserves its real input element for keyboard navigation and form submission."
    package-path="@applied-entropy/styles · @applied-entropy/web · @applied-entropy/vue"
    :props-api="propsApi"
    :events-api="eventsApi"
    :slots-api="slotsApi"
    :attributes-api="attributesApi"
    :classes-api="classesApi"
  >
    <DemoStage
      title="Checkboxes, check-all tri-state, and radios"
      description="Toggle individual children or the master checkbox to observe live indeterminate tri-state behaviour."
      :native-html="checkAllNativeHtml"
      :vue-code="checkAllVueCode"
      stacked
    >
      <template #vue>
        <AeFormGrid :columns="2">
          <AeFieldset legend="Services to cache">
            <div class="ae-check-group">
              <AeCheckbox
                :model-value="allChecked"
                :indeterminate="indeterminate"
                label="All services"
                @update:model-value="(val) => toggleAll(Boolean(val))"
              />
              <AeCheckbox
                v-for="svc in allServices"
                :key="svc"
                v-model="selectedServices"
                :value="svc"
                :label="svc"
                style="margin-left: 24px"
              />
            </div>
          </AeFieldset>
          <AeFieldset legend="Slice size">
            <div class="ae-check-group">
              <AeRadio v-model="slice" name="vue-slice" value="1" label="1 MB" />
              <AeRadio v-model="slice" name="vue-slice" value="4" label="4 MB" />
              <AeRadio v-model="slice" name="vue-slice" value="8" label="8 MB" />
            </div>
          </AeFieldset>
        </AeFormGrid>
      </template>
    </DemoStage>

    <DemoStage
      title="Switches and choice cards"
      description="Use switches for immediate settings and choice cards when an option needs a sentence of context."
      :native-html="switchChoiceNativeHtml"
      :vue-code="switchChoiceVueCode"
      stacked
    >
      <template #vue>
        <div class="ae-stack">
          <div class="ae-check-group">
            <AeSwitch v-model="prefill" label="Prefill overnight" />
            <AeSwitch
              v-model="throttle"
              spread
              label="Throttle during events"
              description="Cap each client at 100 Mbit/s while doors are open."
            />
          </div>
          <AeFieldset legend="Cache mode">
            <AeChoiceGrid>
              <AeChoiceCard
                v-model="cacheMode"
                name="vue-mode"
                value="mono"
                title="Monolithic"
                description="One container for every service."
                meta="Up to 2 Gbit/s"
              />
              <AeChoiceCard
                v-model="cacheMode"
                name="vue-mode"
                value="sni"
                title="Sniproxy"
                description="Passes HTTPS through untouched."
                meta="No disk needed"
              />
            </AeChoiceGrid>
          </AeFieldset>
        </div>
      </template>
    </DemoStage>

    <DemoStage
      title="Segmented control and range slider"
      description="Segmented controls use native radio groups; range sliders paint the active track fill and keep the output value synchronised."
      :native-html="segmentedRangeNativeHtml"
      :vue-code="segmentedRangeVueCode"
      stacked
    >
      <template #vue>
        <AeFormGrid :columns="2">
          <AeField label="Time range" label-tag="span">
            <AeSegmented
              v-model="timeRange"
              block
              :options="[
                { value: '1h', label: '1 h' },
                { value: '24h', label: '24 h' },
                { value: '7d', label: '7 d' },
              ]"
            />
          </AeField>
          <AeField label="Cache size">
            <AeRange v-model="cacheSize" :min="1" :max="16" unit="TB" show-scale />
          </AeField>
        </AeFormGrid>
      </template>
    </DemoStage>
  </ComponentDocFrame>
</template>
