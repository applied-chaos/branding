<script setup lang="ts">
import { AeBadge, AeButton, AeTag } from "@applied-entropy/vue";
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

const INITIAL_TAGS = ["raspberry-pi", "oled", "trainboard", "python"];
const removableTags = ref<string[]>([...INITIAL_TAGS]);
const filterOpenSource = ref(true);
const filterHardware = ref(false);
const filterBroadcast = ref(true);

function removeTag(tag: string): void {
  removableTags.value = removableTags.value.filter((item) => item !== tag);
}

function resetVueTags(): void {
  removableTags.value = [...INITIAL_TAGS];
}

function wireNativeReset(host: HTMLElement): void {
  const btn = host.querySelector<HTMLButtonElement>("[data-demo-reset-tags]");
  if (!btn) {
    return;
  }
  btn.addEventListener("click", () => {
    host.querySelectorAll<HTMLElement>(".ae-tag[hidden]").forEach((el) => {
      el.hidden = false;
    });
  });
}

const badgesNativeHtml = `<div class="ae-stack">
  <div class="ae-cluster">
    <span class="ae-badge">Archived</span>
    <span class="ae-badge ae-badge--accent">New</span>
    <span class="ae-badge ae-badge--info">Beta</span>
    <span class="ae-badge ae-badge--success">Passing</span>
    <span class="ae-badge ae-badge--warning">Rate limited</span>
    <span class="ae-badge ae-badge--danger">Failing</span>
  </div>
  <div class="ae-cluster">
    <span class="ae-badge ae-badge--outline">v2.3.0</span>
    <span class="ae-badge ae-badge--dot ae-badge--success">Online</span>
    <span class="ae-badge ae-badge--dot ae-badge--warning" role="img" aria-label="Degraded"></span>
    <span class="ae-badge ae-badge--caps ae-badge--danger">Production</span>
    <span class="ae-badge ae-badge--count ae-badge--accent">12</span>
    <span class="ae-badge ae-badge--count ae-badge--danger">99+</span>
  </div>
</div>`;

const badgesVueCode = `<AeBadge>Archived</AeBadge>
<AeBadge tone="accent">New</AeBadge>
<AeBadge tone="info">Beta</AeBadge>
<AeBadge tone="success">Passing</AeBadge>
<AeBadge tone="warning">Rate limited</AeBadge>
<AeBadge tone="danger">Failing</AeBadge>

<AeBadge outline>v2.3.0</AeBadge>
<AeBadge dot tone="success">Online</AeBadge>
<AeBadge dot tone="warning" label="Degraded" />
<AeBadge caps tone="danger">Production</AeBadge>
<AeBadge tone="accent" :count="12" />
<AeBadge tone="danger" :count="140" />`;

const tagsNativeHtml = `<div class="ae-stack">
  <div class="ae-cluster">
    <span class="ae-tag"><i class="ae-i ae-i-tag" aria-hidden="true"></i>lancache</span>
    <a class="ae-tag" href="#/components/badges-tags"><i class="ae-i ae-i-server" aria-hidden="true"></i>AS204776</a>
  </div>
  <div class="ae-cluster">
    <span class="ae-tag">raspberry-pi<button class="ae-tag__remove" type="button" data-ae-tag-remove aria-label="Remove raspberry-pi"><i class="ae-i ae-i-x" aria-hidden="true"></i></button></span>
    <span class="ae-tag">oled<button class="ae-tag__remove" type="button" data-ae-tag-remove aria-label="Remove oled"><i class="ae-i ae-i-x" aria-hidden="true"></i></button></span>
    <span class="ae-tag">trainboard<button class="ae-tag__remove" type="button" data-ae-tag-remove aria-label="Remove trainboard"><i class="ae-i ae-i-x" aria-hidden="true"></i></button></span>
    <span class="ae-tag">python<button class="ae-tag__remove" type="button" data-ae-tag-remove aria-label="Remove python"><i class="ae-i ae-i-x" aria-hidden="true"></i></button></span>
    <button class="ae-btn ae-btn--quiet ae-btn--sm" type="button" data-demo-reset-tags>Reset</button>
  </div>
  <div class="ae-cluster">
    <button class="ae-tag" type="button" data-ae-tag-toggle aria-pressed="true"><i class="ae-i ae-i-check ae-tag__check" aria-hidden="true"></i>Open source</button>
    <button class="ae-tag" type="button" data-ae-tag-toggle aria-pressed="false"><i class="ae-i ae-i-check ae-tag__check" aria-hidden="true"></i>Hardware</button>
    <button class="ae-tag" type="button" data-ae-tag-toggle aria-pressed="true"><i class="ae-i ae-i-check ae-tag__check" aria-hidden="true"></i>Broadcast</button>
  </div>
</div>`;

const tagsVueCode = `<AeTag icon="tag">lancache</AeTag>
<AeTag href="#/components/badges-tags" icon="server">AS204776</AeTag>

<AeTag
  v-for="tag in removableTags"
  :key="tag"
  removable
  :remove-label="\`Remove \${tag}\`"
  @remove="removeTag(tag)"
>
  {{ tag }}
</AeTag>

<AeTag v-model:selected="filterOpenSource" selectable>Open source</AeTag>
<AeTag v-model:selected="filterHardware" selectable>Hardware</AeTag>
<AeTag v-model:selected="filterBroadcast" selectable>Broadcast</AeTag>`;

const propsApi: ApiPropRow[] = [
  {
    name: "tone",
    type: '"neutral" | "accent" | "info" | "success" | "warning" | "danger"',
    default: '"neutral"',
    description:
      "Semantic status tint for AeBadge (AeTag supports neutral, info, success, warning, danger).",
  },
  {
    name: "size",
    type: '"sm" | "md" | "lg"',
    default: '"md"',
    description: "Size modifier; text never drops below 12px.",
  },
  {
    name: "outline / dot / caps (AeBadge)",
    type: "boolean",
    default: "false",
    description:
      "Transparent outline, leading status dot (bare 8px dot when empty with label), or uppercase Display 800 environment pill.",
  },
  {
    name: "count / countMax (AeBadge)",
    type: "boolean | number | string / number",
    default: "false / 99",
    description: "Tabular count pill, capping numeric values at countMax (e.g. 99+).",
  },
  {
    name: "removable / removeLabel (AeTag)",
    type: "boolean / string",
    default: 'false / "Remove tag"',
    description: "Adds an accessible remove button emitting the remove event.",
  },
  {
    name: "selectable / selected (AeTag)",
    type: "boolean / boolean",
    default: "false / false",
    description: "Renders an interactive toggle button with aria-pressed and v-model:selected.",
  },
];

const eventsApi: ApiEventRow[] = [
  {
    name: "remove (AeTag)",
    description: "Emitted when the remove button inside a removable tag is activated.",
  },
  {
    name: "update:selected (AeTag)",
    payload: "boolean",
    description: "Emitted when a selectable tag toggles selection.",
  },
];

const slotsApi: ApiSlotRow[] = [
  { name: "default", description: "Badge or tag label." },
  { name: "icon", description: "Custom icon escape hatch overriding the icon prop." },
];

const attributesApi: ApiAttributeRow[] = [
  {
    attribute: "data-ae-tag-remove",
    values: '"" | "destroy"',
    description:
      "Hides (or removes on 'destroy') the ancestor .ae-tag, shifts focus cleanly, and announces removal.",
  },
  {
    attribute: "data-ae-tag-toggle",
    description: "Toggles aria-pressed on click and dispatches ae:change.",
  },
];

const classesApi: ApiClassRow[] = [
  {
    className: ".ae-badge",
    description:
      "Non-interactive status pill with --accent, --info, --success, --warning, --danger, --outline, --dot, --caps, --count modifiers.",
  },
  {
    className: ".ae-tag",
    description: "Category or filter chip with .ae-tag__remove and .ae-tag__check sub-elements.",
  },
];
</script>

<template>
  <ComponentDocFrame
    title="Badges and tags"
    description="Badges describe static status or counts and are never clickable. Tags represent categories, links, removable chips, or selectable filters."
    package-path="@applied-entropy/vue · @applied-entropy/web"
    :props-api="propsApi"
    :events-api="eventsApi"
    :slots-api="slotsApi"
    :attributes-api="attributesApi"
    :classes-api="classesApi"
  >
    <DemoStage
      title="Badges"
      description="Pair colour with clear wording; bare dots require role='img' and an accessible label."
      :native-html="badgesNativeHtml"
      :vue-code="badgesVueCode"
    >
      <template #vue>
        <div class="ae-stack">
          <div class="ae-cluster">
            <AeBadge>Archived</AeBadge>
            <AeBadge tone="accent">New</AeBadge>
            <AeBadge tone="info">Beta</AeBadge>
            <AeBadge tone="success">Passing</AeBadge>
            <AeBadge tone="warning">Rate limited</AeBadge>
            <AeBadge tone="danger">Failing</AeBadge>
          </div>
          <div class="ae-cluster">
            <AeBadge outline>v2.3.0</AeBadge>
            <AeBadge dot tone="success">Online</AeBadge>
            <AeBadge dot tone="warning" label="Degraded" />
            <AeBadge caps tone="danger">Production</AeBadge>
            <AeBadge tone="accent" :count="12" />
            <AeBadge tone="danger" :count="140" />
          </div>
        </div>
      </template>
    </DemoStage>

    <DemoStage
      title="Tags"
      description="Static labels sit at 24px; link and toggle chips step up to 28px for comfortable pointer and touch targets."
      :native-html="tagsNativeHtml"
      :vue-code="tagsVueCode"
      @native-ready="wireNativeReset"
    >
      <template #vue>
        <div class="ae-stack">
          <div class="ae-cluster">
            <AeTag icon="tag">lancache</AeTag>
            <AeTag href="#/components/badges-tags" icon="server">AS204776</AeTag>
          </div>
          <div class="ae-cluster">
            <AeTag
              v-for="tag in removableTags"
              :key="tag"
              removable
              :remove-label="`Remove ${tag}`"
              @remove="removeTag(tag)"
            >
              {{ tag }}
            </AeTag>
            <AeButton variant="quiet" size="sm" @click="resetVueTags">Reset</AeButton>
          </div>
          <div class="ae-cluster">
            <AeTag v-model:selected="filterOpenSource" selectable>Open source</AeTag>
            <AeTag v-model:selected="filterHardware" selectable>Hardware</AeTag>
            <AeTag v-model:selected="filterBroadcast" selectable>Broadcast</AeTag>
          </div>
        </div>
      </template>
    </DemoStage>
  </ComponentDocFrame>
</template>
