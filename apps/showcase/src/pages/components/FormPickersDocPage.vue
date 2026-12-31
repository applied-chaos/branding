<script setup lang="ts">
import type { AeDateRange, AeSize } from "@applied-entropy/core";
import { AeColorInput, AeDatePicker, AeField, AeFormGrid, AeStepper } from "@applied-entropy/vue";
import { computed, ref } from "vue";
import ComponentDocFrame from "../../components/ComponentDocFrame.vue";
import DemoStage from "../../components/DemoStage.vue";
import type {
  ApiAttributeRow,
  ApiClassRow,
  ApiEventRow,
  ApiPropRow,
} from "../../components/apiTypes.js";

const size = ref<AeSize>("md");
const seats = ref(96);
const brandColor = ref("#06B6D4");
const doorsOpen = ref<string | null>("2026-12-18");
const weekend = ref<AeDateRange>({ start: "2026-12-18", end: "2026-12-20" });
const loadIn = ref<AeDateRange>({ start: "2026-12-17", end: "2026-12-18" });

const stepperSizeClass = computed(() => (size.value === "md" ? "" : ` ae-stepper--${size.value}`));
const colorSizeClass = computed(() =>
  size.value === "md" ? "" : ` ae-color-input--${size.value}`,
);
const inputSizeClass = computed(() => (size.value === "md" ? "" : ` ae-input--${size.value}`));

const stepperColorNativeHtml = computed(
  () => `<div class="ae-form-grid ae-form-grid--2">
  <div class="ae-field">
    <label class="ae-label" for="sc-stepper-seats">Seats</label>
    <div class="ae-stepper${stepperSizeClass.value}" data-ae-stepper>
      <button type="button" data-ae-step="down" aria-label="Decrease seats"><i class="ae-i ae-i-minus" aria-hidden="true"></i></button>
      <input id="sc-stepper-seats" type="number" min="0" max="128" step="8" value="96">
      <button type="button" data-ae-step="up" aria-label="Increase seats"><i class="ae-i ae-i-plus" aria-hidden="true"></i></button>
    </div>
    <p class="ae-help">In steps of 8, up to 128. Home and End jump to the bounds.</p>
  </div>
  <div class="ae-field">
    <label class="ae-label" for="sc-brand-colour">Brand colour</label>
    <div class="ae-input-group ae-color-input${colorSizeClass.value}" data-ae-color-input>
      <input class="ae-color-input__swatch" type="color" value="#06b6d4" aria-label="Pick a colour">
      <input class="ae-input${inputSizeClass.value} ae-input--mono" id="sc-brand-colour" value="#06B6D4" maxlength="7" spellcheck="false" autocomplete="off">
    </div>
    <p class="ae-help">Type a 3- or 6-digit hex value or pick from the swatch.</p>
  </div>
</div>`,
);

const stepperColorVueCode = computed(
  () => `<AeFormGrid :columns="2">
  <AeField label="Seats" hint="In steps of 8, up to 128. Home and End jump to the bounds.">
    <AeStepper v-model="seats" :min="0" :max="128" :step="8" size="${size.value}" />
  </AeField>
  <AeField label="Brand colour" hint="Type a 3- or 6-digit hex value or pick from the swatch.">
    <AeColorInput v-model="brandColor" size="${size.value}" />
  </AeField>
</AeFormGrid>`,
);

const datePickerNativeHtml = `<div class="ae-form-grid ae-form-grid--2">
  <div class="ae-field">
    <label class="ae-label" for="sc-dp-single">Doors open</label>
    <div class="ae-date-picker" data-ae-date-picker data-today="2026-12-13">
      <div class="ae-date-picker__field">
        <input class="ae-input" id="sc-dp-single" type="text" value="18 Dec 2026" autocomplete="off">
        <button class="ae-btn ae-btn--quiet ae-btn--icon ae-btn--sm ae-date-picker__trigger" type="button" popovertarget="sc-dp-single-pop" aria-label="Choose date"><i class="ae-i ae-i-calendar" aria-hidden="true"></i></button>
      </div>
      <div class="ae-popover ae-date-picker__popover" id="sc-dp-single-pop" popover role="dialog" aria-label="Choose date">
        <div class="ae-date-picker__panel"></div>
      </div>
    </div>
    <p class="ae-help">Type 2026-12-18 or 18 Dec 2026, or pick from the calendar.</p>
  </div>
  <div class="ae-field">
    <label class="ae-label" for="sc-dp-range">Event weekend</label>
    <div class="ae-date-picker ae-date-picker--range" data-ae-date-picker data-range data-today="2026-12-13">
      <div class="ae-date-picker__field">
        <input class="ae-input" id="sc-dp-range" type="text" value="18 Dec 2026 to 20 Dec 2026" autocomplete="off">
        <button class="ae-btn ae-btn--quiet ae-btn--icon ae-btn--sm ae-date-picker__trigger" type="button" popovertarget="sc-dp-range-pop" aria-label="Choose dates"><i class="ae-i ae-i-calendar" aria-hidden="true"></i></button>
      </div>
      <div class="ae-popover ae-date-picker__popover" id="sc-dp-range-pop" popover role="dialog" aria-label="Choose dates">
        <div class="ae-date-picker__panel"></div>
      </div>
    </div>
    <p class="ae-help">Pick the start day, then the end day.</p>
  </div>
  <div class="ae-field ae-form-grid__wide">
    <label class="ae-label" for="sc-dp-inline">Load-in window (inline)</label>
    <div class="ae-date-picker ae-date-picker--range ae-date-picker--inline" data-ae-date-picker data-range data-today="2026-12-13">
      <div class="ae-date-picker__field">
        <input class="ae-input" id="sc-dp-inline" type="text" value="17 Dec 2026 to 18 Dec 2026" autocomplete="off">
      </div>
      <div class="ae-date-picker__panel ae-date-picker__panel--inline"></div>
    </div>
  </div>
</div>`;

const datePickerVueCode = `<AeFormGrid :columns="2">
  <AeField label="Doors open" hint="Type 2026-12-18 or 18 Dec 2026, or pick from the calendar.">
    <AeDatePicker v-model="doorsOpen" today="2026-12-13" />
  </AeField>
  <AeField label="Event weekend" hint="Pick the start day, then the end day.">
    <AeDatePicker v-model="weekend" range today="2026-12-13" />
  </AeField>
  <AeField class="ae-form-grid__wide" label="Load-in window (inline)">
    <AeDatePicker v-model="loadIn" range inline today="2026-12-13" />
  </AeField>
</AeFormGrid>`;

const propsRows: ApiPropRow[] = [
  {
    name: "AeStepper.modelValue",
    type: "number",
    default: "0",
    description: "Numeric value (v-model).",
  },
  {
    name: "AeStepper.size",
    type: '"sm" | "md" | "lg"',
    default: '"md"',
    description: "Normalised 1.0 control height replacing pre-1.0 small boolean.",
  },
  {
    name: "AeStepper.min / max / step",
    type: "number",
    default: "step: 1",
    description: "Clamping bounds and step increment.",
  },
  {
    name: "AeColorInput.modelValue",
    type: "string",
    default: '"#06B6D4"',
    description: "Normalised uppercase 6-digit hex string (v-model).",
  },
  {
    name: "AeDatePicker.modelValue",
    type: "AeIsoDate | AeDateRange | null",
    default: "null",
    description: "ISO YYYY-MM-DD date or { start, end } range.",
  },
  {
    name: "AeDatePicker.range / inline",
    type: "boolean",
    default: "false",
    description: "Enables two-click range selection or renders the grid inline without a popover.",
  },
  {
    name: "AeDatePicker.min / max / weekStartsOn",
    type: "AeIsoDate / AeWeekStart",
    default: "weekStartsOn: 1",
    description: "Optional bounds and weekday start (Monday default for en-GB).",
  },
  {
    name: "AeStepper.allowEmpty",
    type: "boolean",
    default: "false",
    description: "Lets the field be blank, with a null model value.",
  },
];

const eventsRows: ApiEventRow[] = [
  {
    name: "update:modelValue",
    payload: "number | string | AeDatePickerModel",
    description: "Emitted on stepper step, valid colour change, or date selection.",
  },
  {
    name: "ae:color-change",
    payload: "{ value: string }",
    description: "Native Helpers event dispatched by createColorInput.",
  },
  {
    name: "ae:date-picker-change",
    payload: "{ value: AeDatePickerValue }",
    description: "Native Helpers event dispatched by createDatePicker.",
  },
];

const attributesRows: ApiAttributeRow[] = [
  {
    attribute: "data-ae-stepper / data-ae-step",
    values: '"up" | "down"',
    description: "Wires createStepper() and up/down step buttons.",
  },
  {
    attribute: "data-ae-color-input",
    description: "Wires createColorInput() bi-directional swatch and hex sync.",
  },
  {
    attribute: "data-ae-date-picker",
    values: "data-range, data-min, data-max, data-today, data-week-starts-on",
    description: "Wires createDatePicker() in single, range, popover, or inline mode.",
  },
];

const classesRows: ApiClassRow[] = [
  {
    className: ".ae-stepper",
    description: "Number stepper with --sm (30px) and --lg (44px) modifiers.",
  },
  {
    className: ".ae-color-input",
    description: "Input group holding .ae-color-input__swatch and mono hex .ae-input.",
  },
  {
    className: ".ae-date-picker",
    description: "Date picker shell with --range, --inline, __popover, __panel, __grid, and __day.",
  },
];
</script>

<template>
  <ComponentDocFrame
    title="Steppers, colour and date pickers"
    description="Normalised-size Stepper, bi-directional ColorInput, and Headless Core DatePicker in single, range, popover, and inline variants."
    :props-api="propsRows"
    :events-api="eventsRows"
    :attributes-api="attributesRows"
    :classes-api="classesRows"
  >
    <template #controls>
      <div class="sc-doc__control-group">
        <span class="sc-doc__control-label">Size</span>
        <div class="ae-segmented" role="radiogroup" aria-label="Control size">
          <label><input v-model="size" type="radio" value="sm" /> Small</label>
          <label><input v-model="size" type="radio" value="md" /> Medium</label>
          <label><input v-model="size" type="radio" value="lg" /> Large</label>
        </div>
      </div>
    </template>

    <DemoStage
      title="Stepper and colour input"
      description="Stepper uses the normalised 1.0 size scale (sm, md, lg) with min/max clamping and Arrow/Home/End keyboard support. ColorInput keeps swatch and hex text synced."
      :native-html="stepperColorNativeHtml"
      :vue-code="stepperColorVueCode"
    >
      <template #vue>
        <AeFormGrid :columns="2">
          <AeField label="Seats" hint="In steps of 8, up to 128. Home and End jump to the bounds.">
            <AeStepper v-model="seats" :min="0" :max="128" :step="8" :size="size" />
          </AeField>
          <AeField
            label="Brand colour"
            hint="Type a 3- or 6-digit hex value or pick from the swatch."
          >
            <AeColorInput v-model="brandColor" :size="size" />
          </AeField>
        </AeFormGrid>
      </template>
    </DemoStage>

    <DemoStage
      title="Date picker (single, range and inline)"
      description="Backed by Headless Core calendar maths with en-GB locale defaults, Monday week start, full keyboard grid navigation, and anchor positioning fallback."
      :native-html="datePickerNativeHtml"
      :vue-code="datePickerVueCode"
    >
      <template #vue>
        <AeFormGrid :columns="2">
          <AeField
            label="Doors open"
            hint="Type 2026-12-18 or 18 Dec 2026, or pick from the calendar."
          >
            <AeDatePicker v-model="doorsOpen" today="2026-12-13" />
          </AeField>
          <AeField label="Event weekend" hint="Pick the start day, then the end day.">
            <AeDatePicker v-model="weekend" range today="2026-12-13" />
          </AeField>
          <AeField class="ae-form-grid__wide" label="Load-in window (inline)">
            <AeDatePicker v-model="loadIn" range inline today="2026-12-13" />
          </AeField>
        </AeFormGrid>
      </template>
    </DemoStage>
  </ComponentDocFrame>
</template>
