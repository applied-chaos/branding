<script setup lang="ts">
import { AeButton, AeEmpty, AeSkeleton, AeSpinner, AeWait } from "@applied-entropy/vue";
import ComponentDocFrame from "../../components/ComponentDocFrame.vue";
import DemoStage from "../../components/DemoStage.vue";
import type { ApiClassRow, ApiPropRow, ApiSlotRow } from "../../components/apiTypes.js";

const spinnerWaitNative = `<div class="ae-stack">
  <div class="ae-cluster">
    <span class="ae-spinner ae-spinner--sm" role="status"><span class="ae-visually-hidden">Loading</span></span>
    <span class="ae-spinner" role="status"><span class="ae-visually-hidden">Loading</span></span>
    <span class="ae-spinner ae-spinner--lg" role="status"><span class="ae-visually-hidden">Loading</span></span>
    <span class="ae-spinner ae-spinner--lg ae-spinner--accent" role="status"><span class="ae-visually-hidden">Syncing</span></span>
  </div>
  <span class="ae-wait ae-wait--inline" role="status">
    <span class="ae-spinner ae-spinner--sm" aria-hidden="true"></span>
    <span>Checking cache nodes</span>
  </span>
  <div class="ae-wait" role="status">
    <span class="ae-spinner ae-spinner--accent" aria-hidden="true"></span>
    <p><strong>Waiting for lan-cache-04</strong><span class="ae-wait__detail">This page updates when the node checks in.</span></p>
  </div>
</div>`;

const spinnerWaitVue = `<div class="ae-cluster">
  <AeSpinner size="sm" />
  <AeSpinner />
  <AeSpinner size="lg" />
  <AeSpinner size="lg" accent label="Syncing" />
</div>
<AeWait inline :accent="false">Checking cache nodes</AeWait>
<AeWait title="Waiting for lan-cache-04" detail="This page updates when the node checks in." />`;

const emptyNative = `<div class="ae-stack">
  <div class="ae-empty ae-empty--boxed">
    <span class="ae-empty__icon"><i class="ae-i ae-i-server" aria-hidden="true"></i></span>
    <p class="ae-empty__title">No cache nodes yet</p>
    <p class="ae-empty__text">Add a node to start caching game downloads for your LAN.</p>
    <div class="ae-empty__actions">
      <button class="ae-btn ae-btn--primary" type="button"><i class="ae-i ae-i-plus" aria-hidden="true"></i>Add a node</button>
    </div>
  </div>
  <div class="ae-empty ae-empty--sm ae-empty--boxed">
    <span class="ae-empty__icon"><i class="ae-i ae-i-search" aria-hidden="true"></i></span>
    <p class="ae-empty__title">No repositories match "atem-mini"</p>
    <p class="ae-empty__text">Check the spelling, or search by language instead.</p>
  </div>
</div>`;

const emptyVue = `<AeEmpty
  variant="boxed"
  icon="server"
  title="No cache nodes yet"
  description="Add a node to start caching game downloads for your LAN."
>
  <template #actions>
    <AeButton variant="primary" icon="plus">Add a node</AeButton>
  </template>
</AeEmpty>

<AeEmpty
  variant="sm"
  boxed
  icon="search"
  title='No repositories match "atem-mini"'
  description="Check the spelling, or search by language instead."
/>`;

const skeletonNative = `<div class="ae-stack">
  <div class="ae-skeleton-row" aria-busy="true">
    <span class="ae-skeleton ae-skeleton--avatar" aria-hidden="true"></span>
    <div class="ae-skeleton-row__lines">
      <span class="ae-skeleton ae-skeleton--text" style="width:50%" aria-hidden="true"></span>
      <span class="ae-skeleton ae-skeleton--text" style="width:80%" aria-hidden="true"></span>
    </div>
  </div>
  <div class="ae-skeleton-card" aria-busy="true">
    <span class="ae-skeleton ae-skeleton--block" aria-hidden="true"></span>
    <span class="ae-skeleton ae-skeleton--title" aria-hidden="true"></span>
    <span class="ae-skeleton ae-skeleton--text" aria-hidden="true"></span>
    <span class="ae-skeleton ae-skeleton--text" style="width:60%" aria-hidden="true"></span>
    <p class="ae-visually-hidden" role="status">Loading preview</p>
  </div>
</div>`;

const skeletonVue = `<AeSkeleton variant="row" />
<AeSkeleton variant="card" label="Loading preview" />`;

const propsApi: ApiPropRow[] = [
  {
    name: "size / accent / label / decorative (AeSpinner)",
    type: "AeSize | boolean | string",
    default: '"md" / "Loading"',
    description:
      "Spinner diameter (16/24/40px), cyan accent tint, sr-only label, and decorative toggle.",
  },
  {
    name: "title / detail / inline / accent (AeWait)",
    type: "string | boolean",
    description:
      "Wait status headline, secondary help line, inline compact mode, and accent spinner.",
  },
  {
    name: "title / description / icon / variant / boxed (AeEmpty)",
    type: 'string | AeIconName | "default"|"boxed"|"sm"|"card" | boolean',
    description: "Empty state copy, icon, and density/border variants.",
  },
  {
    name: "variant / width / height / lines / label (AeSkeleton)",
    type: '"text"|"title"|"avatar"|"block"|"row"|"card" | string | number',
    default: '"text"',
    description: "Placeholder shape or composite row/card with reduced-motion safety.",
  },
];

const slotsApi: ApiSlotRow[] = [
  { name: "default (AeWait)", description: "Inline message or custom secondary detail content." },
  {
    name: "illustration / icon / default / actions (AeEmpty)",
    description: "Custom artwork, icon override, description body, and CTA buttons.",
  },
];

const classesApi: ApiClassRow[] = [
  {
    className: ".ae-spinner / --sm / --lg / --accent",
    description: "Spinning ring inheriting currentcolor or Signal Cyan.",
  },
  {
    className: ".ae-wait / .ae-wait--inline",
    description: "Neutral sunken waiting row and inline busy message.",
  },
  {
    className: ".ae-empty / --boxed / --sm / --card",
    description: "Centred zero-data state with narrow 44ch description measure.",
  },
  {
    className: ".ae-skeleton / --text|--title|--avatar|--block / -row / -card",
    description: "Pulsing placeholders that stop animating under prefers-reduced-motion.",
  },
];
</script>

<template>
  <ComponentDocFrame
    title="Spinners, waits, empty states, and skeletons"
    description="Calm busy indicators and helpful zero-data states with accessible status semantics and reduced-motion respect."
    package-path="@applied-entropy/vue · @applied-entropy/styles"
    :props-api="propsApi"
    :slots-api="slotsApi"
    :classes-api="classesApi"
  >
    <DemoStage
      title="Spinners and waiting rows"
      description="Spinners announce role='status' via visually hidden text; waiting rows explain background waits neutrally."
      :native-html="spinnerWaitNative"
      :vue-code="spinnerWaitVue"
    >
      <template #vue>
        <div class="ae-stack">
          <div class="ae-cluster">
            <AeSpinner size="sm" />
            <AeSpinner />
            <AeSpinner size="lg" />
            <AeSpinner size="lg" accent label="Syncing" />
          </div>
          <AeWait inline :accent="false">Checking cache nodes</AeWait>
          <AeWait
            title="Waiting for lan-cache-04"
            detail="This page updates when the node checks in."
          />
        </div>
      </template>
    </DemoStage>

    <DemoStage
      title="Empty states"
      description="State what lives here, why it is empty, and offer the next step."
      :native-html="emptyNative"
      :vue-code="emptyVue"
    >
      <template #vue>
        <div class="ae-stack">
          <AeEmpty
            variant="boxed"
            icon="server"
            title="No cache nodes yet"
            description="Add a node to start caching game downloads for your LAN."
          >
            <template #actions>
              <AeButton variant="primary" icon="plus">Add a node</AeButton>
            </template>
          </AeEmpty>
          <AeEmpty
            variant="sm"
            boxed
            icon="search"
            title='No repositories match "atem-mini"'
            description="Check the spelling, or search by language instead."
          />
        </div>
      </template>
    </DemoStage>

    <DemoStage
      title="Skeletons"
      description="Match the rough shape of incoming content and pair regions with aria-busy and a status line."
      :native-html="skeletonNative"
      :vue-code="skeletonVue"
    >
      <template #vue>
        <div class="ae-stack">
          <AeSkeleton variant="row" />
          <AeSkeleton variant="card" label="Loading preview" />
        </div>
      </template>
    </DemoStage>
  </ComponentDocFrame>
</template>
