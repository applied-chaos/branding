<script setup lang="ts">
import {
  AeButton,
  AeButtonGroup,
  AeSteps,
  AeWizard,
  AeWizardRail,
  type AeStep,
  type AeWizardGroup,
  type AeWizardGroupInput,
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

const verticalSteps = ref(false);
const wizardHost = ref("lancache-01");
const wizardError = ref("");

const stepItems: AeStep[] = [
  { title: "Pick a disk", description: "1 TB NVMe at /cache", state: "complete" },
  { title: "Point DNS", description: "Answering for 214 CDN hostnames", state: "complete" },
  { title: "Set your station", state: "current", richDescription: true, action: true },
  { title: "Check hit rate", description: "Needs a day of real traffic", state: "upcoming" },
];

const railGroups: AeWizardGroup[] = [
  {
    label: "Before you start",
    steps: [{ id: "verify", label: "Verify email", state: "complete", icon: "mail" }],
  },
  {
    label: "Your network",
    steps: [
      { id: "network", label: "Network", state: "error" },
      { id: "bridge", label: "Bridge", state: "current" },
      { id: "device", label: "Device", state: "upcoming" },
    ],
  },
];

const wizardGroups: AeWizardGroupInput[] = [
  {
    label: "Node setup",
    steps: [
      { id: "hardware", label: "Hardware" },
      { id: "review", label: "Review" },
    ],
  },
];

function validateWizardStep(stepId: string): boolean {
  if (stepId === "hardware" && !wizardHost.value.trim()) {
    wizardError.value = "Enter a hostname before continuing.";
    return false;
  }
  wizardError.value = "";
  return true;
}

const stepsNativeHtml = `<ol class="ae-steps" aria-label="Setup progress (Native)">
  <li class="ae-steps__item ae-steps__item--complete">
    <span class="ae-steps__marker" aria-hidden="true"><i class="ae-i ae-i-check ae-i--sm" aria-hidden="true"></i></span>
    <span class="ae-steps__text"><span class="ae-steps__title"><span class="ae-visually-hidden">Complete: </span>Pick a disk</span><span class="ae-steps__desc">1 TB NVMe at /cache</span></span>
  </li>
  <li class="ae-steps__item ae-steps__item--complete">
    <span class="ae-steps__marker" aria-hidden="true"><i class="ae-i ae-i-check ae-i--sm" aria-hidden="true"></i></span>
    <span class="ae-steps__text"><span class="ae-steps__title"><span class="ae-visually-hidden">Complete: </span>Point DNS</span><span class="ae-steps__desc">Answering for 214 CDN hostnames</span></span>
  </li>
  <li class="ae-steps__item" aria-current="step">
    <span class="ae-steps__marker" aria-hidden="true">3</span>
    <span class="ae-steps__text">
      <span class="ae-steps__title"><span class="ae-visually-hidden">Next: </span>Set your station</span>
      <span class="ae-steps__desc">Add your CRS code to <code>config.toml</code>.</span>
      <span class="ae-steps__action"><button class="ae-btn ae-btn--primary ae-btn--sm" type="button">Find CRS code</button></span>
    </span>
  </li>
  <li class="ae-steps__item">
    <span class="ae-steps__marker" aria-hidden="true">4</span>
    <span class="ae-steps__text"><span class="ae-steps__title">Check hit rate</span><span class="ae-steps__desc">Needs a day of real traffic</span></span>
  </li>
</ol>`;

const stepsVueCode = `<AeSteps :steps="stepItems" :vertical="verticalSteps" label="Setup progress">
  <template #description>Add your CRS code to <code>config.toml</code>.</template>
  <template #actions>
    <AeButton variant="primary" size="sm">Find CRS code</AeButton>
  </template>
</AeSteps>`;

const railNativeHtml = `<ol class="ae-wizard__rail" aria-label="Wizard step states (Native)" style="border:1px solid var(--ae-border);border-radius:var(--ae-radius-card);background:var(--ae-panel)">
  <li class="ae-wizard__step" data-state="complete"><button class="ae-wizard__tab" type="button" disabled><span class="ae-wizard__marker"><span class="ae-wizard__num"><i class="ae-i ae-i-mail" aria-hidden="true"></i></span><i class="ae-i ae-i-check" aria-hidden="true"></i></span><span class="ae-wizard__label"><span class="ae-visually-hidden">Done: </span>Verify email</span></button></li>
  <li class="ae-wizard__step" data-state="error"><button class="ae-wizard__tab" type="button" aria-current="step"><span class="ae-wizard__marker"><span class="ae-wizard__num">1</span><i class="ae-i ae-i-alert-circle" aria-hidden="true"></i></span><span class="ae-wizard__label"><span class="ae-visually-hidden">Needs attention: </span>Network</span></button></li>
  <li class="ae-wizard__step" data-state="current"><button class="ae-wizard__tab" type="button" aria-current="step"><span class="ae-wizard__marker"><span class="ae-wizard__num">2</span><i class="ae-i ae-i-check" aria-hidden="true"></i></span><span class="ae-wizard__label">Bridge</span></button></li>
  <li class="ae-wizard__step" data-state="upcoming"><button class="ae-wizard__tab" type="button" disabled><span class="ae-wizard__marker"><span class="ae-wizard__num">3</span><i class="ae-i ae-i-check" aria-hidden="true"></i></span><span class="ae-wizard__label">Device</span></button></li>
</ol>`;

const railVueCode = `<AeWizardRail :groups="railGroups" label="Progress" />`;

const wizardNativeHtml = `<form class="ae-wizard" data-ae-wizard novalidate aria-label="Set up node (Native)">
  <ol class="ae-wizard__rail" aria-label="Wizard progress (Native)">
    <li class="ae-wizard__step" data-state="upcoming"><button class="ae-wizard__tab" type="button"><span class="ae-wizard__marker"><span class="ae-wizard__num">1</span><i class="ae-i ae-i-check" aria-hidden="true"></i></span><span class="ae-wizard__label">Hardware</span></button></li>
    <li class="ae-wizard__step" data-state="upcoming"><button class="ae-wizard__tab" type="button"><span class="ae-wizard__marker"><span class="ae-wizard__num">2</span><i class="ae-i ae-i-check" aria-hidden="true"></i></span><span class="ae-wizard__label">Review</span></button></li>
  </ol>
  <div class="ae-wizard__main">
    <section class="ae-wizard__panel" data-ae-wizard-step="0" aria-labelledby="sc-wz-h0">
      <h3 class="ae-wizard__title" id="sc-wz-h0" tabindex="-1">Hardware</h3>
      <p class="ae-wizard__intro">Describe the host for this node.</p>
      <div class="ae-field">
        <label class="ae-label" for="sc-wz-host">Hostname</label>
        <input class="ae-input" id="sc-wz-host" name="host" value="lancache-01" required>
      </div>
    </section>
    <section class="ae-wizard__panel" data-ae-wizard-step="1" data-ae-wizard-review hidden aria-labelledby="sc-wz-h1">
      <h3 class="ae-wizard__title" id="sc-wz-h1" tabindex="-1">Review</h3>
      <div class="ae-wizard__summary" data-ae-wizard-summary></div>
    </section>
    <section class="ae-wizard__panel" data-ae-wizard-success hidden aria-labelledby="sc-wz-hs">
      <div class="ae-wizard__success">
        <span class="ae-wizard__success-icon"><i class="ae-i ae-i-circle-check" aria-hidden="true"></i></span>
        <h3 class="ae-wizard__title" id="sc-wz-hs" tabindex="-1">Node created</h3>
        <button class="ae-btn ae-btn--ghost ae-btn--sm" type="button" data-ae-wizard-reset>Set up another</button>
      </div>
    </section>
  </div>
  <footer class="ae-wizard__footer">
    <span class="ae-wizard__count" data-ae-wizard-count aria-live="polite"></span>
    <button class="ae-btn ae-btn--ghost" type="button" data-ae-wizard-back>Back</button>
    <button class="ae-btn ae-btn--primary" type="button" data-ae-wizard-next data-final-label="Create node">Next</button>
  </footer>
</form>`;

const wizardVueCode = `<AeWizard
  :groups="wizardGroups"
  :validate-step="validateWizardStep"
  final-label="Create node"
  label="Set up node"
>
  <template #hardware>...</template>
  <template #review>...</template>
  <template #success="{ reset }">
    <AeButton variant="ghost" size="sm" @click="reset">Set up another</AeButton>
  </template>
</AeWizard>`;

const apiProps: ApiPropRow[] = [
  {
    name: "steps / vertical (AeSteps)",
    type: "AeStep[] / boolean",
    default: "required / false",
    description: "Step status display with complete, current, error, and upcoming states.",
  },
  {
    name: "groups / label (AeWizardRail)",
    type: "AeWizardGroup[] / string",
    default: 'required / "Progress"',
    description: "Grouped progress rail supporting icon-marker steps and useLinkComponent() links.",
  },
  {
    name: "groups / steps / page / validateStep (AeWizard)",
    type: "AeWizardGroupInput[] / boolean / fn",
    default: "required / false",
    description:
      "Interactive multi-step form with live status count announcements and step validation.",
  },
  {
    name: "groups / emptyText (AeWizardSummary)",
    type: "{ id, title, items }[] / string",
    default: "- / Not set",
    description:
      "A wizard's review step. The actions slot receives each group, for its Edit button.",
  },
];

const apiEvents: ApiEventRow[] = [
  {
    name: "select (AeWizardRail)",
    payload: "id: string",
    description: "Emitted when an interactive step is clicked.",
  },
  {
    name: "step / error / complete / reset (AeWizard)",
    payload: "{ id, index } | []",
    description: "Emitted on step changes, validation failures, completion, and reset.",
  },
];

const apiSlots: ApiSlotRow[] = [
  {
    name: "description / actions (AeSteps)",
    description: "Rich description and step action slots receiving { step, index }.",
  },
  {
    name: "#<step.id> / #success (AeWizard)",
    description: "Step panels and completion panel (receives { reset }).",
  },
];

const apiAttributes: ApiAttributeRow[] = [
  {
    attribute: "data-ae-wizard",
    values: "boolean",
    description:
      "Activates Native Helpers multi-step validation, review summary, and live announcements.",
  },
  {
    attribute: "data-ae-wizard-step / -review / -success",
    values: "index | boolean",
    description: "Maps panels to rail steps, auto-built review summary, and completion view.",
  },
  {
    attribute: "data-state",
    values: "complete | current | error | upcoming",
    description: "Step state displayed on each rail item.",
  },
];

const apiClasses: ApiClassRow[] = [
  {
    className: ".ae-steps / --vertical",
    description: "Progress list (horizontal from 601px unless --vertical).",
  },
  {
    className: ".ae-wizard / --page / .ae-wizard-shell",
    description: "Card wizard, full-page wizard with vertical rail, and full-viewport shell.",
  },
  {
    className: ".ae-wizard__rail / __rail-label",
    description: "Step rail and group labels (numbered steps skip icon-marker steps).",
  },
];
</script>

<template>
  <ComponentDocFrame
    title="Steps and wizard"
    description="Status progress indicators and multi-step flows with grouped rails, icon markers, validation errors, and live announcements."
    package-path="@applied-entropy/styles · @applied-entropy/core · @applied-entropy/web · @applied-entropy/vue"
    :props-api="apiProps"
    :events-api="apiEvents"
    :slots-api="apiSlots"
    :attributes-api="apiAttributes"
    :classes-api="apiClasses"
  >
    <DemoStage
      title="Steps"
      description="Complete, current, error, and upcoming step states with visually hidden status prefixes, rich descriptions, and action slots."
      :native-html="stepsNativeHtml"
      :vue-code="stepsVueCode"
      stacked
    >
      <template #controls>
        <AeButtonGroup label="Orientation">
          <AeButton
            variant="ghost"
            size="sm"
            :pressed="!verticalSteps"
            @click="verticalSteps = false"
            >Horizontal</AeButton
          >
          <AeButton variant="ghost" size="sm" :pressed="verticalSteps" @click="verticalSteps = true"
            >Vertical</AeButton
          >
        </AeButtonGroup>
      </template>
      <template #vue>
        <AeSteps :steps="stepItems" :vertical="verticalSteps" label="Setup progress (Vue)">
          <template #description>Add your CRS code to <code>config.toml</code>.</template>
          <template #actions>
            <AeButton variant="primary" size="sm">Find CRS code</AeButton>
          </template>
        </AeSteps>
      </template>
    </DemoStage>

    <DemoStage
      title="Wizard rail (groups and icon markers)"
      description="Icon-marker steps do not increment step numbers; complete and error states announce Done and Needs attention to assistive tech."
      :native-html="railNativeHtml"
      :vue-code="railVueCode"
      stacked
    >
      <template #vue>
        <AeWizardRail
          :groups="railGroups"
          label="Wizard step states (Vue)"
          style="
            border: 1px solid var(--ae-border);
            border-radius: var(--ae-radius-card);
            background: var(--ae-panel);
          "
        />
      </template>
    </DemoStage>

    <DemoStage
      title="Interactive wizard"
      description="Step validation blocks progression on error, focuses headings on navigation, announces step counts via aria-live, and finishes on a completion view."
      :native-html="wizardNativeHtml"
      :vue-code="wizardVueCode"
      stacked
    >
      <template #vue>
        <AeWizard
          :groups="wizardGroups"
          :validate-step="validateWizardStep"
          label="Set up node (Vue)"
          rail-label="Wizard progress (Vue)"
          final-label="Create node"
        >
          <template #hardware>
            <h3 class="ae-wizard__title" tabindex="-1">Hardware</h3>
            <p class="ae-wizard__intro">Describe the host for this node.</p>
            <div class="ae-field">
              <label class="ae-label" for="sc-vue-wz-host">Hostname</label>
              <input
                id="sc-vue-wz-host"
                v-model="wizardHost"
                class="ae-input"
                :aria-invalid="wizardError ? 'true' : undefined"
              />
              <p v-if="wizardError" class="ae-error">{{ wizardError }}</p>
            </div>
          </template>
          <template #review>
            <h3 class="ae-wizard__title" tabindex="-1">Review</h3>
            <p class="ae-wizard__intro">Confirm your configuration before creating the node.</p>
            <div class="ae-wizard__summary">
              <section class="ae-wizard__group">
                <div class="ae-wizard__group-head"><h4>Hardware</h4></div>
                <dl>
                  <div>
                    <dt>Hostname</dt>
                    <dd>{{ wizardHost || "Not set" }}</dd>
                  </div>
                </dl>
              </section>
            </div>
          </template>
          <template #success="{ reset }">
            <div class="ae-wizard__success">
              <span class="ae-wizard__success-icon"
                ><i class="ae-i ae-i-circle-check" aria-hidden="true"
              /></span>
              <h3 class="ae-wizard__title" tabindex="-1">Node created</h3>
              <AeButton variant="ghost" size="sm" @click="reset">Set up another</AeButton>
            </div>
          </template>
        </AeWizard>
      </template>
    </DemoStage>
  </ComponentDocFrame>
</template>
