<script setup lang="ts">
import type { AeSize } from "@applied-entropy/core";
import {
  AeButton,
  AeButtonGroup,
  AeCopyButton,
  AeSplitButton,
  AeToolbar,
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
const notifyPressed = ref(false);
const range = ref<"day" | "week" | "month">("week");
const splitMessage = ref("Ready");
const boldActive = ref(true);

const sizeClass = computed(() => (size.value === "md" ? "" : ` ae-btn--${size.value}`));

const variantsNativeHtml = computed(
  () => `<div class="ae-cluster">
  <button class="ae-btn ae-btn--primary${sizeClass.value}" type="button">Start lancache</button>
  <button class="ae-btn ae-btn--secondary${sizeClass.value}" type="button">Save draft</button>
  <button class="ae-btn ae-btn--ghost${sizeClass.value}" type="button">View logs</button>
  <button class="ae-btn ae-btn--quiet${sizeClass.value}" type="button">Skip for now</button>
  <button class="ae-btn ae-btn--link${sizeClass.value}" type="button">Changelog</button>
  <button class="ae-btn ae-btn--danger${sizeClass.value}" type="button">Purge cache</button>
  <button class="ae-btn ae-btn--danger-ghost${sizeClass.value}" type="button">Remove client</button>
</div>`,
);

const variantsVueCode = computed(
  () => `<AeButton variant="primary" size="${size.value}">Start lancache</AeButton>
<AeButton variant="secondary" size="${size.value}">Save draft</AeButton>
<AeButton variant="ghost" size="${size.value}">View logs</AeButton>
<AeButton variant="quiet" size="${size.value}">Skip for now</AeButton>
<AeButton variant="link" size="${size.value}">Changelog</AeButton>
<AeButton variant="danger" size="${size.value}">Purge cache</AeButton>
<AeButton variant="danger-ghost" size="${size.value}">Remove client</AeButton>`,
);

const statesNativeHtml = `<div class="ae-cluster">
  <button class="ae-btn ae-btn--primary" type="button" aria-busy="true" aria-disabled="true">Saving</button>
  <button class="ae-btn ae-btn--ghost" type="button" data-ae-press aria-pressed="false">
    <i class="ae-i ae-i-bell" aria-hidden="true"></i>Notify me
  </button>
  <button class="ae-btn ae-btn--ghost" type="button">
    <i class="ae-i ae-i-git-pull-request" aria-hidden="true"></i>Pull requests<span class="ae-btn__count">12</span>
  </button>
  <button class="ae-btn ae-btn--ghost ae-btn--icon" type="button" aria-label="Settings">
    <i class="ae-i ae-i-settings" aria-hidden="true"></i>
  </button>
  <button class="ae-btn ae-btn--primary" type="button" disabled>Disabled</button>
</div>`;

const statesVueCode = `<AeButton variant="primary" busy>Saving</AeButton>
<AeButton v-model:pressed="notifyPressed" variant="ghost" icon="bell">Notify me</AeButton>
<AeButton variant="ghost" icon="git-pull-request" :count="12">Pull requests</AeButton>
<AeButton variant="ghost" icon="settings" icon-only aria-label="Settings" />
<AeButton variant="primary" disabled>Disabled</AeButton>`;

const groupsNativeHtml = `<div class="ae-cluster">
  <div class="ae-btn-group" role="group" aria-label="Time range" data-ae-press-group>
    <button class="ae-btn ae-btn--ghost" type="button" data-ae-press aria-pressed="false">Day</button>
    <button class="ae-btn ae-btn--ghost" type="button" data-ae-press aria-pressed="true">Week</button>
    <button class="ae-btn ae-btn--ghost" type="button" data-ae-press aria-pressed="false">Month</button>
  </div>
  <div class="ae-split-btn">
    <button class="ae-btn ae-btn--primary" type="button">Deploy</button>
    <button class="ae-btn ae-btn--primary ae-btn--icon" type="button" aria-label="Deploy options" aria-haspopup="menu" aria-expanded="false">
      <i class="ae-i ae-i-chevron-down" aria-hidden="true"></i>
    </button>
  </div>
</div>`;

const groupsVueCode = `<AeButtonGroup label="Time range">
  <AeButton variant="ghost" :pressed="range === 'day'" @click="range = 'day'">Day</AeButton>
  <AeButton variant="ghost" :pressed="range === 'week'" @click="range = 'week'">Week</AeButton>
  <AeButton variant="ghost" :pressed="range === 'month'" @click="range = 'month'">Month</AeButton>
</AeButtonGroup>

<AeSplitButton label="Deploy" menu-label="Deploy options" variant="primary" />`;

const copyNativeHtml = `<div class="ae-cluster">
  <button class="ae-btn ae-btn--ghost ae-copy" type="button" data-ae-copy="docker pull ghcr.io/appliedentropy/php:8.4">
    <span class="ae-copy__idle"><i class="ae-i ae-i-copy" aria-hidden="true"></i>Copy command</span>
    <span class="ae-copy__done"><i class="ae-i ae-i-check" aria-hidden="true"></i>Copied</span>
  </button>
  <button class="ae-btn ae-btn--ghost ae-btn--icon ae-copy" type="button" data-ae-copy="10.20.0.14" aria-label="Copy IP address">
    <span class="ae-copy__idle"><i class="ae-i ae-i-copy" aria-hidden="true"></i></span>
    <span class="ae-copy__done"><i class="ae-i ae-i-check" aria-hidden="true"></i></span>
  </button>
</div>`;

const copyVueCode = `<AeCopyButton value="docker pull ghcr.io/appliedentropy/php:8.4" label="Copy command" />
<AeCopyButton value="10.20.0.14" icon-only label="Copy IP address" />`;

const toolbarNativeHtml = `<div class="ae-toolbar" role="toolbar" aria-label="Text formatting" data-ae-toolbar>
  <button class="ae-btn ae-btn--quiet ae-btn--icon ae-btn--sm" type="button" aria-label="Bold" data-ae-press aria-pressed="true"><i class="ae-i ae-i-bold" aria-hidden="true"></i></button>
  <button class="ae-btn ae-btn--quiet ae-btn--icon ae-btn--sm" type="button" aria-label="Italic" data-ae-press aria-pressed="false"><i class="ae-i ae-i-italic" aria-hidden="true"></i></button>
  <span class="ae-toolbar__sep" role="separator"></span>
  <button class="ae-btn ae-btn--quiet ae-btn--icon ae-btn--sm" type="button" aria-label="Link"><i class="ae-i ae-i-link" aria-hidden="true"></i></button>
  <span class="ae-toolbar__spacer"></span>
  <button class="ae-btn ae-btn--danger-ghost ae-btn--sm" type="button">Clear</button>
</div>`;

const toolbarVueCode = `<AeToolbar label="Text formatting" roving-focus>
  <AeButton v-model:pressed="boldActive" variant="quiet" size="sm" icon="bold" icon-only aria-label="Bold" />
  <AeButton variant="quiet" size="sm" icon="italic" icon-only aria-label="Italic" />
  <span class="ae-toolbar__sep" role="separator" />
  <AeButton variant="quiet" size="sm" icon="link" icon-only aria-label="Link" />
  <span class="ae-toolbar__spacer" />
  <AeButton variant="danger-ghost" size="sm">Clear</AeButton>
</AeToolbar>`;

const propsApi: ApiPropRow[] = [
  {
    name: "variant",
    type: '"primary" | "secondary" | "ghost" | "quiet" | "link" | "danger" | "danger-ghost"',
    default: '"ghost"',
    description:
      "Visual hierarchy of AeButton, AeSplitButton, and AeCopyButton. Primary enforces Ink-on-Cyan contrast.",
  },
  {
    name: "size",
    type: '"sm" | "md" | "lg"',
    default: '"md"',
    description: "Control height: 30px (sm), 36px (md), or 44px (lg).",
  },
  {
    name: "icon / trailingIcon",
    type: "AeIconName",
    description: "Typed Tabler icon name rendered before or after the label.",
  },
  {
    name: "iconOnly / block",
    type: "boolean",
    default: "false",
    description: "Square icon-only button (requires aria-label) or full-width block button.",
  },
  {
    name: "count / countMax",
    type: "number | string / number",
    default: "undefined / 99",
    description: "Optional tabular count chip inside AeButton.",
  },
  {
    name: "busy / disabled / pressed",
    type: "boolean",
    default: "false / false / undefined",
    description:
      "Sets aria-busy spinner, disabled state, or toggle button aria-pressed (v-model:pressed).",
  },
  {
    name: "value / timeout (AeCopyButton)",
    type: "string | (() => string) / number",
    default: "required / 1500",
    description: "Text copied to clipboard and duration of the confirmation state in milliseconds.",
  },
  {
    name: "rovingFocus (AeToolbar)",
    type: "boolean",
    default: "false",
    description:
      "Switches role to toolbar and wires ArrowLeft/ArrowRight/Home/End roving tabindex.",
  },
];

const eventsApi: ApiEventRow[] = [
  {
    name: "update:pressed",
    payload: "boolean | undefined",
    description: "Emitted when a toggle AeButton changes pressed state.",
  },
  {
    name: "action / toggle",
    payload: "MouseEvent",
    description: "Emitted by AeSplitButton for the primary action and menu trigger.",
  },
  {
    name: "copy / error",
    payload: "string / void",
    description: "Emitted by AeCopyButton on clipboard write success or failure.",
  },
];

const slotsApi: ApiSlotRow[] = [
  { name: "default", description: "Primary button label or group/toolbar children." },
  {
    name: "icon / trailing-icon",
    description: "Custom icon escape hatch overriding the typed icon prop.",
  },
  {
    name: "trigger / menu (AeSplitButton)",
    description: "Custom trigger or sibling popover menu slot.",
  },
  {
    name: "copied / copied-icon (AeCopyButton)",
    description: "Custom confirmed state content and icon.",
  },
];

const attributesApi: ApiAttributeRow[] = [
  { attribute: "data-ae-press", description: "Toggles aria-pressed on click in Native Helpers." },
  {
    attribute: "data-ae-press-group",
    description: "Makes child data-ae-press buttons mutually exclusive.",
  },
  {
    attribute: "data-ae-copy",
    values: "element-id | literal text",
    description:
      "Copies referenced element text or literal value with temporary data-copied feedback.",
  },
  {
    attribute: "data-ae-toolbar",
    description: "Wires roving tabindex and arrow-key navigation across toolbar controls.",
  },
];

const classesApi: ApiClassRow[] = [
  {
    className: ".ae-btn",
    description:
      "Base button style with --primary, --secondary, --ghost, --quiet, --link, --danger, --danger-ghost, --sm, --lg, --icon, --block modifiers.",
  },
  {
    className: ".ae-btn-group / .ae-split-btn",
    description: "Joins adjacent buttons with shared edges and hairline dividers.",
  },
  {
    className: ".ae-copy",
    description:
      "Swaps .ae-copy__idle and .ae-copy__done in success tone while [data-copied] is set.",
  },
  {
    className: ".ae-toolbar",
    description: "Bordered wrapping action strip with .ae-toolbar__sep and .ae-toolbar__spacer.",
  },
];
</script>

<template>
  <ComponentDocFrame
    title="Buttons and actions"
    description="Buttons start actions, groups join related choices, split buttons pair a safe default with menu variations, copy buttons confirm in place, and toolbars hold compact control strips."
    package-path="@applied-entropy/vue · @applied-entropy/web"
    :props-api="propsApi"
    :events-api="eventsApi"
    :slots-api="slotsApi"
    :attributes-api="attributesApi"
    :classes-api="classesApi"
  >
    <DemoStage
      title="Variants and sizes"
      description="Use one primary (Signal Cyan with Ink text) button per view; step other actions back to secondary, ghost, or quiet."
      :native-html="variantsNativeHtml"
      :vue-code="variantsVueCode"
    >
      <template #controls>
        <label for="btn-size-select" style="font-weight: 600">Size</label>
        <select id="btn-size-select" v-model="size" class="ae-select" style="max-width: 140px">
          <option value="sm">sm (30px)</option>
          <option value="md">md (36px)</option>
          <option value="lg">lg (44px)</option>
        </select>
      </template>
      <template #vue>
        <div class="ae-cluster">
          <AeButton variant="primary" :size="size">Start lancache</AeButton>
          <AeButton variant="secondary" :size="size">Save draft</AeButton>
          <AeButton variant="ghost" :size="size">View logs</AeButton>
          <AeButton variant="quiet" :size="size">Skip for now</AeButton>
          <AeButton variant="link" :size="size">Changelog</AeButton>
          <AeButton variant="danger" :size="size">Purge cache</AeButton>
          <AeButton variant="danger-ghost" :size="size">Remove client</AeButton>
        </div>
      </template>
    </DemoStage>

    <DemoStage
      title="States, counts, and icon-only buttons"
      description="Loading uses aria-busy with an inline spinner; toggle buttons track aria-pressed; icon-only buttons are square and require an accessible label."
      :native-html="statesNativeHtml"
      :vue-code="statesVueCode"
    >
      <template #vue>
        <div class="ae-cluster">
          <AeButton variant="primary" busy>Saving</AeButton>
          <AeButton v-model:pressed="notifyPressed" variant="ghost" icon="bell">Notify me</AeButton>
          <AeButton variant="ghost" icon="git-pull-request" :count="12">Pull requests</AeButton>
          <AeButton variant="ghost" icon="settings" icon-only aria-label="Settings" />
          <AeButton variant="primary" disabled>Disabled</AeButton>
        </div>
      </template>
    </DemoStage>

    <DemoStage
      title="Button groups and split buttons"
      description="Button groups join mutually related actions; split buttons separate a safe primary action from a menu trigger."
      :native-html="groupsNativeHtml"
      :vue-code="groupsVueCode"
    >
      <template #vue>
        <div class="ae-cluster">
          <AeButtonGroup label="Time range">
            <AeButton variant="ghost" :pressed="range === 'day'" @click="range = 'day'">
              Day
            </AeButton>
            <AeButton variant="ghost" :pressed="range === 'week'" @click="range = 'week'">
              Week
            </AeButton>
            <AeButton variant="ghost" :pressed="range === 'month'" @click="range = 'month'">
              Month
            </AeButton>
          </AeButtonGroup>

          <AeSplitButton
            label="Deploy"
            menu-label="Deploy options"
            variant="primary"
            @action="splitMessage = 'Deploying'"
            @toggle="splitMessage = 'Menu toggled'"
          />
          <span class="ae-muted" style="font-size: var(--ae-text-caption)">{{ splitMessage }}</span>
        </div>
      </template>
    </DemoStage>

    <DemoStage
      title="Copy buttons"
      description="Copy buttons confirm clipboard writes in place with a temporary success state and polite live announcement."
      :native-html="copyNativeHtml"
      :vue-code="copyVueCode"
    >
      <template #vue>
        <div class="ae-cluster">
          <AeCopyButton value="docker pull ghcr.io/appliedentropy/php:8.4" label="Copy command" />
          <AeCopyButton value="10.20.0.14" icon-only label="Copy IP address" />
        </div>
      </template>
    </DemoStage>

    <DemoStage
      title="Toolbars"
      description="Toolbars group compact controls with dividers and flexible spacers. Enable roving focus when using role='toolbar'."
      :native-html="toolbarNativeHtml"
      :vue-code="toolbarVueCode"
      stacked
    >
      <template #vue>
        <AeToolbar label="Text formatting" roving-focus>
          <AeButton
            v-model:pressed="boldActive"
            variant="quiet"
            size="sm"
            icon="bold"
            icon-only
            aria-label="Bold"
          />
          <AeButton variant="quiet" size="sm" icon="italic" icon-only aria-label="Italic" />
          <span class="ae-toolbar__sep" role="separator" />
          <AeButton variant="quiet" size="sm" icon="link" icon-only aria-label="Link" />
          <span class="ae-toolbar__spacer" />
          <AeButton variant="danger-ghost" size="sm">Clear</AeButton>
        </AeToolbar>
      </template>
    </DemoStage>
  </ComponentDocFrame>
</template>
