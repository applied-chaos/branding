<script setup lang="ts">
import type { AeSize } from "@applied-entropy/core";
import {
  AeButton,
  AeField,
  AeFormGrid,
  AeInput,
  AeInputGroup,
  AePasswordReveal,
  AeSearch,
  AeSelect,
  AeTextarea,
} from "@applied-entropy/vue";
import { computed, ref } from "vue";
import ComponentDocFrame from "../../components/ComponentDocFrame.vue";
import DemoStage from "../../components/DemoStage.vue";
import type {
  ApiAttributeRow,
  ApiClassRow,
  ApiEventRow,
  ApiPropRow,
  ApiSlotRow,
} from "../../components/apiTypes.js";

const size = ref<AeSize>("md");
const host = ref("cache-01");
const eventName = ref("Severn LAN 12");
const invalidHost = ref("cache_01");
const portalHost = ref("wifi.winterlan.example");
const searchQuery = ref("lancache-01");
const password = ref("hunter2-but-longer");
const passwordVisible = ref(false);
const notes = ref("East hall on the 10G switch, port 14.");
const role = ref("both");

const sizeClass = computed(() => (size.value === "md" ? "" : ` ae-input--${size.value}`));

const fieldNativeHtml = computed(
  () => `<div class="ae-form-grid ae-form-grid--2">
  <div class="ae-field">
    <label class="ae-label" for="sc-host">Node name<span class="ae-label__req" aria-hidden="true">*</span></label>
    <input class="ae-input${sizeClass.value} ae-input--mono" id="sc-host" required value="cache-01" aria-describedby="sc-host-help">
    <p class="ae-help" id="sc-host-help">Becomes the hostname, so keep it short.</p>
  </div>
  <div class="ae-field">
    <label class="ae-label" for="sc-bad">Invalid node</label>
    <input class="ae-input${sizeClass.value}" id="sc-bad" value="cache_01" aria-invalid="true" aria-describedby="sc-bad-err">
    <p class="ae-error" id="sc-bad-err"><i class="ae-i ae-i-alert-circle" aria-hidden="true"></i>Use lowercase letters, numbers and hyphens only.</p>
  </div>
  <div class="ae-field ae-form-grid__wide">
    <label class="ae-label" for="sc-ev">Event name<span class="ae-label__opt">Optional</span></label>
    <input class="ae-input${sizeClass.value}" id="sc-ev" value="Severn LAN 12" data-ae-counter="sc-ev-n" data-max="24" aria-describedby="sc-ev-help">
    <div class="ae-field__foot">
      <p class="ae-help" id="sc-ev-help">Shown on the captive portal.</p>
      <span class="ae-field__counter" id="sc-ev-n" aria-live="polite"></span>
    </div>
  </div>
</div>`,
);

const fieldVueCode = computed(
  () => `<AeFormGrid :columns="2">
  <AeField label="Node name" required hint="Becomes the hostname, so keep it short.">
    <AeInput v-model="host" size="${size.value}" mono />
  </AeField>
  <AeField label="Invalid node" error="Use lowercase letters, numbers and hyphens only.">
    <AeInput v-model="invalidHost" size="${size.value}" />
  </AeField>
  <AeField class="ae-form-grid__wide" label="Event name" optional hint="Shown on the captive portal." :max-count="24">
    <AeInput v-model="eventName" size="${size.value}" />
  </AeField>
</AeFormGrid>`,
);

const groupNativeHtml = `<div class="ae-form-grid ae-form-grid--2">
  <div class="ae-field">
    <label class="ae-label" for="sc-portal">Portal address</label>
    <div class="ae-input-group">
      <span class="ae-input-group__addon">https://</span>
      <input class="ae-input" id="sc-portal" value="wifi.winterlan.example">
    </div>
  </div>
  <div class="ae-field">
    <label class="ae-label" for="sc-mail">Admin email</label>
    <div class="ae-input-group">
      <i class="ae-i ae-i-mail ae-input-group__icon" aria-hidden="true"></i>
      <input class="ae-input" id="sc-mail" type="email" placeholder="you@example.net">
    </div>
  </div>
  <div class="ae-field ae-form-grid__wide">
    <label class="ae-label" for="sc-voucher">Voucher code</label>
    <div class="ae-input-group ae-input-group--inset-action">
      <input class="ae-input ae-input--mono" id="sc-voucher" value="WINTER-2026">
      <button class="ae-btn ae-btn--ghost" type="button">Apply</button>
    </div>
  </div>
</div>`;

const groupVueCode = `<AeFormGrid :columns="2">
  <AeField label="Portal address">
    <AeInputGroup prefix="https://">
      <AeInput v-model="portalHost" />
    </AeInputGroup>
  </AeField>
  <AeField label="Admin email">
    <AeInputGroup leading-icon="mail">
      <AeInput type="email" placeholder="you@example.net" />
    </AeInputGroup>
  </AeField>
  <AeField class="ae-form-grid__wide" label="Voucher code">
    <AeInputGroup inset-action>
      <AeInput model-value="WINTER-2026" mono />
      <template #action>
        <AeButton variant="ghost">Apply</AeButton>
      </template>
    </AeInputGroup>
  </AeField>
</AeFormGrid>`;

const searchPasswordNativeHtml = `<div class="ae-form-grid ae-form-grid--2">
  <div class="ae-field">
    <label class="ae-label" for="sc-search">Search nodes</label>
    <div class="ae-input-group ae-search">
      <i class="ae-i ae-i-search ae-input-group__icon" aria-hidden="true"></i>
      <input class="ae-input" id="sc-search" type="search" value="lancache-01" placeholder="Name, IP or role" autocomplete="off">
      <button class="ae-input-group__action ae-search__clear" type="button" aria-label="Clear search" data-ae-search-clear>
        <i class="ae-i ae-i-x" aria-hidden="true"></i>
      </button>
    </div>
  </div>
  <div class="ae-field">
    <label class="ae-label" for="sc-pw">Admin password</label>
    <div class="ae-input-group ae-password">
      <input class="ae-input" id="sc-pw" type="password" value="hunter2-but-longer" autocomplete="current-password">
      <button class="ae-input-group__action ae-reveal" type="button" aria-pressed="false" aria-label="Show password" data-ae-password-toggle="sc-pw">
        <i class="ae-i ae-reveal__show ae-i-eye" aria-hidden="true"></i>
        <i class="ae-i ae-reveal__hide ae-i-eye-off" aria-hidden="true"></i>
      </button>
    </div>
  </div>
</div>`;

const searchPasswordVueCode = `<AeFormGrid :columns="2">
  <AeField label="Search nodes">
    <AeSearch v-model="searchQuery" placeholder="Name, IP or role" />
  </AeField>
  <AeField label="Admin password">
    <AePasswordReveal v-model="password" v-model:visible="passwordVisible" />
  </AeField>
</AeFormGrid>`;

const textareaSelectNativeHtml = `<div class="ae-form-grid ae-form-grid--2">
  <div class="ae-field">
    <label class="ae-label" for="sc-ta">Auto-growing notes</label>
    <textarea class="ae-textarea ae-textarea--auto" id="sc-ta" data-ae-autogrow data-ae-counter="sc-ta-n" data-max="140">East hall on the 10G switch, port 14.</textarea>
    <div class="ae-field__foot">
      <p class="ae-help">Grows as you type up to 320px.</p>
      <span class="ae-field__counter" id="sc-ta-n" aria-live="polite"></span>
    </div>
  </div>
  <div class="ae-field">
    <label class="ae-label" for="sc-sel">Cache role</label>
    <select class="ae-select" id="sc-sel">
      <option value="both" selected>Cache and DNS</option>
      <option value="cache">Cache only</option>
      <option value="dns">DNS only</option>
    </select>
  </div>
</div>`;

const textareaSelectVueCode = `<AeFormGrid :columns="2">
  <AeField label="Auto-growing notes" hint="Grows as you type up to 320px." :max-count="140">
    <AeTextarea v-model="notes" auto-grow />
  </AeField>
  <AeField label="Cache role">
    <AeSelect
      v-model="role"
      :options="[
        { value: 'both', label: 'Cache and DNS' },
        { value: 'cache', label: 'Cache only' },
        { value: 'dns', label: 'DNS only' },
      ]"
    />
  </AeField>
</AeFormGrid>`;

const propsApi: ApiPropRow[] = [
  {
    name: "AeField: label / hint / error / validMessage",
    type: "string",
    description:
      "Visible field chrome. Automatically links label[for], aria-describedby, and aria-invalid to any nested Vue form control via AE_FIELD_KEY.",
  },
  {
    name: "AeField: required / optional / disabled / invalid / maxCount",
    type: "boolean | number",
    description:
      "Propagates required, disabled, and invalid states plus live character counter via provide/inject while allowing explicit overrides on nested controls.",
  },
  {
    name: "AeInput / AeSelect: size",
    type: "'sm' | 'md' | 'lg'",
    default: "'md'",
    description: "Control height: 30px (sm), 36px (md), or 44px (lg).",
  },
  {
    name: "AeInput / AeTextarea: mono",
    type: "boolean",
    default: "false",
    description: "Switches to Red Hat Mono for hostnames, paths, config snippets, and hex values.",
  },
  {
    name: "AeInput / AeSelect: autoWidth",
    type: "boolean",
    default: "false",
    description:
      "Adds ae-input--auto / ae-select--auto so short values (a port, a priority) size to their content instead of the full field width.",
  },
  {
    name: "AeTextarea: autoGrow / maxHeight",
    type: "boolean / number",
    default: "false / 320",
    description: "Resizes the textarea smoothly to fit its content up to maxHeight.",
  },
  {
    name: "AeSearch: clearable / shortcut",
    type: "boolean / string",
    default: "true / undefined",
    description: "Shows a reactive clear button when non-empty and an optional keyboard hint.",
  },
  {
    name: "AePasswordReveal: v-model:visible",
    type: "boolean",
    default: "false",
    description: "Toggles password visibility with accessible aria-pressed and label swap.",
  },
  {
    name: "AeField: labelTag",
    type: "label | span | h3 | h4",
    default: "label",
    description: "The element of the label. With for set, its id is that value followed by -label.",
  },
  {
    name: "AeInputGroup: append slot",
    type: "slot",
    default: "-",
    description: "Content after the suffix addon, such as a remove button.",
  },
];

const eventsApi: ApiEventRow[] = [
  {
    name: "update:modelValue",
    payload: "string",
    description:
      "Standard Vue 3.5 defineModel binding on AeInput, AeSearch, AePasswordReveal, AeTextarea, and AeSelect.",
  },
  {
    name: "clear (AeSearch)",
    payload: "[]",
    description: "Emitted when the clear button resets the query and returns focus to the input.",
  },
  {
    name: "ae:password-toggle / ae:search-clear (Native)",
    payload: "CustomEvent",
    description: "Bubbling DOM events dispatched by Native Helpers on toggle or clear.",
  },
];

const slotsApi: ApiSlotRow[] = [
  {
    name: "AeField: default / label / header-action / hint / error / valid",
    description: "Control slot plus optional rich label, header link, and message overrides.",
  },
  {
    name: "AeInputGroup: default / prefix / suffix / action",
    description: "Combines addons, inset icons, inputs, and inline buttons with shared borders.",
  },
  {
    name: "AeInputGroup: autoWidth",
    description:
      "Adds ae-input-group--auto so the group grows to fill a wrapping ae-cluster row beside selects and buttons instead of taking a full row.",
  },
];

const attributesApi: ApiAttributeRow[] = [
  {
    attribute: "data-ae-password-toggle",
    description:
      "Wires a password reveal button (accepts an input ID or targets the sibling input in .ae-password).",
  },
  {
    attribute: "data-ae-search-clear",
    description: "Wires a search clear button, hiding it while the search input is empty.",
  },
  {
    attribute: "data-ae-autogrow",
    description: "Enables progressive auto-grow height resizing on a textarea.",
  },
  {
    attribute: "data-ae-counter / data-max",
    description: "Updates a live character counter element and flags over-limit values.",
  },
];

const classesApi: ApiClassRow[] = [
  {
    className: ".ae-field / .ae-label / .ae-help / .ae-error / .ae-valid",
    description: "Field grid wrapper, label markers, and validation messages.",
  },
  {
    className: ".ae-input / .ae-textarea / .ae-select",
    description:
      "Styled native controls with --sm, --lg, --mono, --auto, and --valid modifiers. .ae-input--auto sizes to its value (min 8ch, max 100%) via field-sizing: content; a size attribute fixes its width instead.",
  },
  {
    className: ".ae-input-group / .ae-search / .ae-password",
    description:
      "Composite field wrappers for addons, inset icons, search clear, and password reveal.",
  },
];
</script>

<template>
  <ComponentDocFrame
    title="Form fields and text inputs"
    description="Native inputs styled to the brand. Every field carries a visible label; in Vue, nesting any control inside AeField wires label[for], aria-describedby, and aria-invalid automatically."
    package-path="@applied-entropy/styles · @applied-entropy/web · @applied-entropy/vue"
    :props-api="propsApi"
    :events-api="eventsApi"
    :slots-api="slotsApi"
    :attributes-api="attributesApi"
    :classes-api="classesApi"
  >
    <DemoStage
      title="Field chrome, sizes, validation, and counters"
      description="Three heights (30px, 36px, 44px), required and optional markers, error states, and live character counters."
      :native-html="fieldNativeHtml"
      :vue-code="fieldVueCode"
      stacked
    >
      <template #controls>
        <div class="ae-cluster">
          <span class="ae-muted">Size:</span>
          <AeButton
            v-for="s in ['sm', 'md', 'lg'] as const"
            :key="s"
            size="sm"
            variant="ghost"
            :pressed="size === s"
            @click="size = s"
          >
            {{ s }}
          </AeButton>
        </div>
      </template>

      <template #vue>
        <AeFormGrid :columns="2">
          <AeField label="Node name" required hint="Becomes the hostname, so keep it short.">
            <AeInput v-model="host" :size="size" mono />
          </AeField>
          <AeField label="Invalid node" error="Use lowercase letters, numbers and hyphens only.">
            <AeInput v-model="invalidHost" :size="size" />
          </AeField>
          <AeField
            class="ae-form-grid__wide"
            label="Event name"
            optional
            hint="Shown on the captive portal."
            :max-count="24"
          >
            <AeInput v-model="eventName" :size="size" />
          </AeField>
        </AeFormGrid>
      </template>
    </DemoStage>

    <DemoStage
      title="Input groups, inset icons, and inline actions"
      description="Combine fixed prefixes or suffixes, decorative inset icons, or an inset action button with shared control borders."
      :native-html="groupNativeHtml"
      :vue-code="groupVueCode"
      stacked
    >
      <template #vue>
        <AeFormGrid :columns="2">
          <AeField label="Portal address">
            <AeInputGroup prefix="https://">
              <AeInput v-model="portalHost" />
            </AeInputGroup>
          </AeField>
          <AeField label="Admin email">
            <AeInputGroup leading-icon="mail">
              <AeInput type="email" placeholder="you@example.net" />
            </AeInputGroup>
          </AeField>
          <AeField class="ae-form-grid__wide" label="Voucher code">
            <AeInputGroup inset-action>
              <AeInput model-value="WINTER-2026" mono />
              <template #action>
                <AeButton variant="ghost">Apply</AeButton>
              </template>
            </AeInputGroup>
          </AeField>
        </AeFormGrid>
      </template>
    </DemoStage>

    <DemoStage
      title="Search and password reveal"
      description="Search includes a clear button that hides while empty and restores focus on clear. PasswordReveal toggles visibility with accessible pressed state."
      :native-html="searchPasswordNativeHtml"
      :vue-code="searchPasswordVueCode"
      stacked
    >
      <template #vue>
        <AeFormGrid :columns="2">
          <AeField label="Search nodes">
            <AeSearch v-model="searchQuery" placeholder="Name, IP or role" />
          </AeField>
          <AeField label="Admin password">
            <AePasswordReveal v-model="password" v-model:visible="passwordVisible" />
          </AeField>
        </AeFormGrid>
      </template>
    </DemoStage>

    <DemoStage
      title="Auto-growing textarea and native select"
      description="Textareas expand reactively with content up to 320px and integrate with AeField counters. Selects remain native for platform accessibility."
      :native-html="textareaSelectNativeHtml"
      :vue-code="textareaSelectVueCode"
      stacked
    >
      <template #vue>
        <AeFormGrid :columns="2">
          <AeField
            label="Auto-growing notes"
            hint="Grows as you type up to 320px."
            :max-count="140"
          >
            <AeTextarea v-model="notes" auto-grow />
          </AeField>
          <AeField label="Cache role">
            <AeSelect
              v-model="role"
              :options="[
                { value: 'both', label: 'Cache and DNS' },
                { value: 'cache', label: 'Cache only' },
                { value: 'dns', label: 'DNS only' },
              ]"
            />
          </AeField>
        </AeFormGrid>
      </template>
    </DemoStage>
  </ComponentDocFrame>
</template>
