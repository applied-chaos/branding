<script setup lang="ts">
import {
  AeButton,
  AeField,
  AeFieldset,
  AeFormActions,
  AeFormGrid,
  AeFormSection,
  AeInput,
  AeSaveBar,
  AeSelect,
  AeSwitch,
  useDirtyForm,
} from "@applied-entropy/vue";
import ComponentDocFrame from "../../components/ComponentDocFrame.vue";
import DemoStage from "../../components/DemoStage.vue";
import type {
  ApiAttributeRow,
  ApiClassRow,
  ApiEventRow,
  ApiPropRow,
  ApiSlotRow,
} from "../../components/apiTypes.js";

const dirtyForm = useDirtyForm({
  name: "lancache-01",
  role: "both",
  prefill: true,
});

const layoutNativeHtml = `<div class="ae-stack">
  <fieldset class="ae-fieldset ae-fieldset--boxed">
    <legend class="ae-legend">Attendee details</legend>
    <div class="ae-form-grid ae-form-grid--2">
      <div class="ae-field">
        <label class="ae-label" for="sc-first">First name</label>
        <input class="ae-input" id="sc-first" value="Priya">
      </div>
      <div class="ae-field">
        <label class="ae-label" for="sc-last">Surname</label>
        <input class="ae-input" id="sc-last" value="Raman">
      </div>
      <div class="ae-field ae-form-grid__wide">
        <label class="ae-label" for="sc-email">Email</label>
        <input class="ae-input" id="sc-email" type="email" value="priya@example.net">
      </div>
    </div>
  </fieldset>

  <section class="ae-form-section" aria-labelledby="sc-sec-native">
    <div class="ae-form-section__head">
      <h3 id="sc-sec-native">Network settings</h3>
      <p>Open on the page with a heading column beside the fields.</p>
    </div>
    <div class="ae-form-section__body">
      <div class="ae-form-grid ae-form-grid--2">
        <div class="ae-field">
          <label class="ae-label" for="sc-zone">DNS zone</label>
          <input class="ae-input ae-input--mono" id="sc-zone" value="cache.lan">
        </div>
        <div class="ae-field">
          <label class="ae-label" for="sc-mtu">MTU</label>
          <input class="ae-input" id="sc-mtu" value="1500">
        </div>
      </div>
    </div>
  </section>

  <div class="ae-form-actions ae-form-actions--between" style="margin-top:0">
    <button class="ae-btn ae-btn--quiet" type="button"><i class="ae-i ae-i-trash" aria-hidden="true"></i>Remove node</button>
    <div class="ae-cluster">
      <button class="ae-btn ae-btn--ghost" type="button">Cancel</button>
      <button class="ae-btn ae-btn--primary" type="button">Save node</button>
    </div>
  </div>
</div>`;

const layoutVueCode = `<AeFieldset legend="Attendee details" boxed>
  <AeFormGrid :columns="2">
    <AeField label="First name"><AeInput model-value="Priya" /></AeField>
    <AeField label="Surname"><AeInput model-value="Raman" /></AeField>
    <AeField class="ae-form-grid__wide" label="Email"><AeInput type="email" model-value="priya@example.net" /></AeField>
  </AeFormGrid>
</AeFieldset>

<AeFormSection title="Cluster settings" description="Open on the page with a heading column beside the fields.">
  <AeFormGrid :columns="2">
    <AeField label="DNS zone"><AeInput model-value="cache.lan" mono /></AeField>
    <AeField label="MTU"><AeInput model-value="1500" /></AeField>
  </AeFormGrid>
</AeFormSection>

<AeFormActions align="between">
  <AeButton variant="quiet" icon="trash">Remove node</AeButton>
  <div class="ae-cluster">
    <AeButton variant="ghost">Cancel</AeButton>
    <AeButton variant="primary">Save node</AeButton>
  </div>
</AeFormActions>`;

const saveBarNativeHtml = `<form data-ae-dirty-form="sc-savebar-native" onsubmit="return false">
  <div class="ae-form-grid ae-form-grid--2" style="margin-bottom:var(--ae-space-4)">
    <div class="ae-field">
      <label class="ae-label" for="sc-sb-name">Node name</label>
      <input class="ae-input" id="sc-sb-name" name="native-node-name" value="lancache-01">
    </div>
    <div class="ae-field">
      <label class="ae-label" for="sc-sb-role">Role</label>
      <select class="ae-select" id="sc-sb-role" name="native-role">
        <option value="both" selected>Cache and DNS</option>
        <option value="cache">Cache only</option>
        <option value="dns">DNS only</option>
      </select>
    </div>
  </div>
  <label class="ae-switch" style="margin-bottom:var(--ae-space-4)">
    <input type="checkbox" role="switch" name="native-prefill" checked> Prefill overnight
  </label>
  <div class="ae-savebar" id="sc-savebar-native" role="region" aria-label="Native unsaved changes" style="position:static" hidden>
    <span class="ae-savebar__text" data-count aria-live="polite">0 unsaved changes</span>
    <button class="ae-btn ae-btn--ghost" type="button" data-ae-discard>Discard</button>
    <button class="ae-btn ae-btn--primary" type="button">Save changes</button>
  </div>
</form>`;

const saveBarVueCode = `const dirtyForm = useDirtyForm({ name: "lancache-01", role: "both", prefill: true });

<form @submit.prevent="dirtyForm.commit()">
  <AeFormGrid :columns="2">
    <AeField label="Node name"><AeInput v-model="dirtyForm.values.value.name" name="vue-node-name" /></AeField>
    <AeField label="Role"><AeSelect v-model="dirtyForm.values.value.role" :options="roles" /></AeField>
  </AeFormGrid>
  <AeSwitch v-model="dirtyForm.values.value.prefill" label="Prefill overnight" />
  <AeSaveBar
    :open="dirtyForm.dirty.value"
    :count="dirtyForm.dirtyCount.value"
    @discard="dirtyForm.discard()"
    @save="dirtyForm.commit()"
  />
</form>`;

const propsApi: ApiPropRow[] = [
  {
    name: "AeFieldset: legend / boxed / disabled",
    type: "string / boolean",
    description: "Semantic field grouping with optional boxed border.",
  },
  {
    name: "AeFormGrid: columns / as",
    type: "1 | 2 | 3 / 'div' | 'form'",
    default: "1 / 'div'",
    description: "Responsive field grid collapsing to one column below 640px.",
  },
  {
    name: "AeFormSection: title / description / headingLevel",
    type: "string / 2 | 3 | 4",
    default: "headingLevel: 3",
    description: "Two-column open settings layout with a label column beside the fields.",
  },
  {
    name: "AeFormActions: align",
    type: "'start' | 'end' | 'between'",
    default: "'start'",
    description: "Divided action row with mobile reverse-stacking for primary actions.",
  },
  {
    name: "AeSaveBar: open / count / saving / discardLabel / saveLabel",
    type: "boolean / number / string",
    description: "Always-ink unsaved changes bar paired with useDirtyForm.",
  },
  {
    name: "AeFieldset: hideLegend",
    type: "boolean",
    default: "false",
    description: "Keeps the legend for screen readers only.",
  },
  {
    name: "AeFieldset: plain",
    type: "boolean",
    default: "-",
    description: "No fieldset styling, for a layout that styles its own.",
  },
];

const eventsApi: ApiEventRow[] = [
  {
    name: "discard / save (AeSaveBar)",
    payload: "[]",
    description: "Emitted when Discard or Save changes is clicked.",
  },
  {
    name: "ae:savebar-discard (Native)",
    payload: "CustomEvent<AeDirtyDiff>",
    description: "Dispatched on the form after Discard resets values.",
  },
];

const slotsApi: ApiSlotRow[] = [
  {
    name: "AeFormSection: default / title / description / head-action",
    description: "Fields column plus custom heading column content.",
  },
  {
    name: "AeSaveBar: default / actions",
    description: "Override the unsaved message or action button group.",
  },
];

const attributesApi: ApiAttributeRow[] = [
  {
    attribute: 'data-ae-dirty-form="savebar-id"',
    description:
      "Tracks form controls against their initial snapshot and toggles the target .ae-savebar.",
  },
  {
    attribute: "data-ae-discard",
    description: "Resets the associated form and hides the save bar.",
  },
  {
    attribute: "data-ae-ignore-dirty",
    description: "Excludes an input from dirty-state tracking.",
  },
];

const classesApi: ApiClassRow[] = [
  {
    className: ".ae-fieldset / .ae-fieldset--boxed / .ae-legend",
    description: "Plain and bordered fieldsets.",
  },
  {
    className: ".ae-form-grid / --2 / --3 / .ae-form-grid__wide",
    description: "Multi-column form layout and full-row span.",
  },
  {
    className: ".ae-form-section / __head / __body",
    description: "Settings-page form section layout.",
  },
  { className: ".ae-form-actions / --end / --between", description: "Form button footer row." },
  {
    className: ".ae-savebar / .ae-savebar__text",
    description: "Always-ink sticky unsaved changes bar with reduced-motion support.",
  },
];
</script>

<template>
  <ComponentDocFrame
    title="Form layouts and save bar"
    description="Compose multi-column grids, open settings sections, action rows, and a dirty-tracked ink save bar that rises only when values change."
    package-path="@applied-entropy/styles · @applied-entropy/web · @applied-entropy/vue"
    :props-api="propsApi"
    :events-api="eventsApi"
    :slots-api="slotsApi"
    :attributes-api="attributesApi"
    :classes-api="classesApi"
  >
    <DemoStage
      title="Fieldset, FormGrid, FormSection, and FormActions"
      description="Form sections sit open on the page separated by 1px rules; boxed fieldsets group standalone controls."
      :native-html="layoutNativeHtml"
      :vue-code="layoutVueCode"
      stacked
    >
      <template #vue>
        <div class="ae-stack">
          <AeFieldset legend="Attendee details" boxed>
            <AeFormGrid :columns="2">
              <AeField label="First name"><AeInput model-value="Priya" /></AeField>
              <AeField label="Surname"><AeInput model-value="Raman" /></AeField>
              <AeField class="ae-form-grid__wide" label="Email">
                <AeInput type="email" model-value="priya@example.net" />
              </AeField>
            </AeFormGrid>
          </AeFieldset>

          <AeFormSection
            title="Cluster settings"
            description="Open on the page with a heading column beside the fields."
          >
            <AeFormGrid :columns="2">
              <AeField label="DNS zone"><AeInput model-value="cache.lan" mono /></AeField>
              <AeField label="MTU"><AeInput model-value="1500" /></AeField>
            </AeFormGrid>
          </AeFormSection>

          <AeFormActions align="between" style="margin-top: 0">
            <AeButton variant="quiet" icon="trash">Remove node</AeButton>
            <div class="ae-cluster">
              <AeButton variant="ghost">Cancel</AeButton>
              <AeButton variant="primary">Save node</AeButton>
            </div>
          </AeFormActions>
        </div>
      </template>
    </DemoStage>

    <DemoStage
      title="Save bar with live dirty tracking"
      description="Edit any control below to raise the ink save bar. Discard restores the initial values; Save changes commits the new clean baseline."
      :native-html="saveBarNativeHtml"
      :vue-code="saveBarVueCode"
      stacked
    >
      <template #vue>
        <form @submit.prevent="dirtyForm.commit()">
          <AeFormGrid :columns="2" style="margin-bottom: var(--ae-space-4)">
            <AeField label="Node name">
              <AeInput v-model="dirtyForm.values.value.name" name="vue-node-name" />
            </AeField>
            <AeField label="Role">
              <AeSelect
                v-model="dirtyForm.values.value.role"
                name="vue-role"
                :options="[
                  { value: 'both', label: 'Cache and DNS' },
                  { value: 'cache', label: 'Cache only' },
                  { value: 'dns', label: 'DNS only' },
                ]"
              />
            </AeField>
          </AeFormGrid>
          <AeSwitch
            v-model="dirtyForm.values.value.prefill"
            name="vue-prefill"
            label="Prefill overnight"
            style="margin-bottom: var(--ae-space-4)"
          />
          <AeSaveBar
            :open="dirtyForm.dirty.value"
            :count="dirtyForm.dirtyCount.value"
            label="Vue unsaved changes"
            style="position: static"
            @discard="dirtyForm.discard()"
            @save="dirtyForm.commit()"
          />
        </form>
      </template>
    </DemoStage>
  </ComponentDocFrame>
</template>
