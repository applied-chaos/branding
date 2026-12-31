<script setup lang="ts">
import {
  AeAccordion,
  AeAccordionItem,
  AeBadge,
  AeButton,
  AeCard,
  AeDivider,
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

const cardAnatomyNative = `<div class="ae-stack">
  <article class="ae-card">
    <header class="ae-card__header">
      <h3 class="ae-card__title">Cache storage</h3>
      <div class="ae-card__actions">
        <a class="ae-card__more" href="#/components/surfaces">All nodes<i class="ae-i ae-i-chevron-right ae-i--sm" aria-hidden="true"></i></a>
      </div>
    </header>
    <div class="ae-card__body">
      <p>3.8 TB of 8 TB used across 2 disks. Eviction starts at 90%.</p>
    </div>
    <footer class="ae-card__footer">
      <p>Hit rate 87% over the last 24 hours</p>
    </footer>
  </article>
  <a class="ae-card" href="#/components/surfaces">
    <header class="ae-card__header">
      <h3 class="ae-card__title">aperture</h3>
      <i class="ae-i ae-i-arrow-up-right ae-card__arrow" aria-hidden="true"></i>
    </header>
    <div class="ae-card__body">
      <p class="ae-muted">Captive portal for LAN events. Check people in and get out of the way.</p>
    </div>
  </a>
</div>`;

const cardAnatomyVue = `<AeCard title="Cache storage" more-label="All nodes" more-href="#/components/surfaces">
  <p>3.8 TB of 8 TB used across 2 disks. Eviction starts at 90%.</p>
  <template #footer><p>Hit rate 87% over the last 24 hours</p></template>
</AeCard>

<AeCard title="aperture" href="#/components/surfaces">
  <p class="ae-muted">Captive portal for LAN events. Check people in and get out of the way.</p>
</AeCard>`;

const cardTonesNative = `<div class="ae-grid--2">
  <article class="ae-card ae-card--info">
    <div class="ae-card__body">
      <h3 class="ae-card__title">mum-04</h3>
      <p class="ae-muted">Warming up</p>
      <span class="ae-badge ae-badge--accent">Syncing</span>
    </div>
  </article>
  <article class="ae-card ae-card--success">
    <div class="ae-card__body">
      <h3 class="ae-card__title">mum-01</h3>
      <p class="ae-muted">Primary cache</p>
      <span class="ae-badge ae-badge--success">Healthy</span>
    </div>
  </article>
  <article class="ae-card ae-card--warning">
    <div class="ae-card__body">
      <h3 class="ae-card__title">mum-02</h3>
      <p class="ae-muted">Disk 91% full</p>
      <span class="ae-badge ae-badge--warning">Evicting</span>
    </div>
  </article>
  <article class="ae-card ae-card--danger">
    <div class="ae-card__body">
      <h3 class="ae-card__title">mum-03</h3>
      <p class="ae-muted">No response for 6 min</p>
      <span class="ae-badge ae-badge--danger">Unreachable</span>
    </div>
  </article>
</div>`;

const cardTonesVue = `<div class="ae-grid--2">
  <AeCard tone="info"><h3 class="ae-card__title">mum-04</h3><p class="ae-muted">Warming up</p><AeBadge tone="accent">Syncing</AeBadge></AeCard>
  <AeCard tone="success"><h3 class="ae-card__title">mum-01</h3><p class="ae-muted">Primary cache</p><AeBadge tone="success">Healthy</AeBadge></AeCard>
  <AeCard tone="warning"><h3 class="ae-card__title">mum-02</h3><p class="ae-muted">Disk 91% full</p><AeBadge tone="warning">Evicting</AeBadge></AeCard>
  <AeCard tone="danger"><h3 class="ae-card__title">mum-03</h3><p class="ae-muted">No response for 6 min</p><AeBadge tone="danger">Unreachable</AeBadge></AeCard>
</div>`;

const dividerNative = `<div>
  <p style="margin:0">Hosted events</p>
  <hr class="ae-divider">
  <p style="margin:0">Self-hosted events</p>
  <div class="ae-divider ae-divider--label" role="separator"><span>or</span></div>
  <button class="ae-btn ae-btn--ghost ae-btn--block" type="button">Continue with email</button>
</div>`;

const dividerVue = `<p style="margin:0">Hosted events</p>
<AeDivider />
<p style="margin:0">Self-hosted events</p>
<AeDivider label="or" />
<AeButton variant="ghost" block>Continue with email</AeButton>`;

const accordionNative = `<div class="ae-stack">
  <div class="ae-accordion" data-ae-accordion>
    <details name="native-acc-demo" open>
      <summary><i class="ae-i ae-i-server ae-accordion__icon" aria-hidden="true"></i>Storage<i class="ae-i ae-i-chevron-down ae-accordion__chevron" aria-hidden="true"></i></summary>
      <div class="ae-accordion__body"><p>Disks, eviction thresholds, and the cache directory.</p></div>
    </details>
    <details name="native-acc-demo">
      <summary><i class="ae-i ae-i-network ae-accordion__icon" aria-hidden="true"></i>Network<i class="ae-i ae-i-chevron-down ae-accordion__chevron" aria-hidden="true"></i></summary>
      <div class="ae-accordion__body"><p>DNS, listen addresses, and upstream resolvers.</p></div>
    </details>
  </div>
  <div class="ae-accordion ae-accordion--plain" data-ae-accordion>
    <details>
      <summary>What does it cost to run?<i class="ae-i ae-i-chevron-down ae-accordion__chevron" aria-hidden="true"></i></summary>
      <div class="ae-accordion__body"><p>A Pi 5 with a USB SSD handles 100 clients under 10 W.</p></div>
    </details>
  </div>
</div>`;

const accordionVue = `<AeAccordion exclusive>
  <AeAccordionItem title="Storage" icon="server" :open="true">
    <p>Disks, eviction thresholds, and the cache directory.</p>
  </AeAccordionItem>
  <AeAccordionItem title="Network" icon="network">
    <p>DNS, listen addresses, and upstream resolvers.</p>
  </AeAccordionItem>
</AeAccordion>

<AeAccordion plain>
  <AeAccordionItem title="What does it cost to run?">
    <p>A Pi 5 with a USB SSD handles 100 clients under 10 W.</p>
  </AeAccordionItem>
</AeAccordion>`;

const propsApi: ApiPropRow[] = [
  {
    name: "title / subtitle (AeCard)",
    type: "string",
    description: "Card header heading and optional muted subtitle.",
  },
  {
    name: "tone (AeCard)",
    type: "AeTone",
    default: '"neutral"',
    description: "1px top border rule in info, success, warning, or danger.",
  },
  {
    name: "flush (AeCard)",
    type: "boolean",
    default: "false",
    description: "Removes body padding for edge-to-edge tables, lists, and banners.",
  },
  {
    name: "href / to (AeCard)",
    type: "string | RouteLocation",
    description: "Turns the whole card into a single linkable destination.",
  },
  {
    name: "moreLabel / moreHref (AeCard)",
    type: "string",
    description: "Quiet chevron header link naming the detail destination.",
  },
  {
    name: "label (AeDivider)",
    type: "string",
    description: "Centred text inside a labelled separator.",
  },
  {
    name: "plain / exclusive / name (AeAccordion)",
    type: "boolean | string",
    description: "Borderless plain style and exclusive native details group name.",
  },
  {
    name: "v-model:open / title / icon (AeAccordionItem)",
    type: "boolean | string | AeIconName",
    description: "Reactive open state, summary heading, and optional leading icon.",
  },
  {
    name: "subtitle / actionsLabel / moreAriaLabel (AeCard)",
    type: "string | string[] / string / string",
    default: "-",
    description:
      "Each subtitle string is a line; actionsLabel names the actions as a group. The title slot puts content such as a badge in the heading.",
  },
];

const eventsApi: ApiEventRow[] = [
  {
    name: "update:open / toggle (AeAccordionItem)",
    payload: "open: boolean",
    description: "Fires when the native details element opens or closes.",
  },
  {
    name: "ae:toggle (Native)",
    payload: "CustomEvent<{ item, index, open }>",
    description: "Dispatched by createAccordion when an item toggles.",
  },
];

const slotsApi: ApiSlotRow[] = [
  {
    name: "header / actions / default / footer (AeCard)",
    description: "Structured card regions; never nest cards inside cards.",
  },
  { name: "default (AeDivider)", description: "Custom label content for a labelled divider." },
  {
    name: "icon / summary / default (AeAccordionItem)",
    description: "Leading summary icon, custom summary markup, and panel body.",
  },
];

const attributesApi: ApiAttributeRow[] = [
  {
    attribute: "data-ae-accordion",
    description: "Enables vertical Arrow/Home/End roving keyboard focus across summary headers.",
  },
  {
    attribute: "name (on <details>)",
    description: "Native HTML exclusive accordion group name.",
  },
];

const classesApi: ApiClassRow[] = [
  {
    className: ".ae-card / --flush / --info|success|warning|danger",
    description:
      "Flat 1px-bordered 10px-radius card surface with optional flush body and 1px top tone border.",
  },
  {
    className: ".ae-card__header / __body / __footer / __more / __arrow",
    description: "Card anatomy parts including destination links and linkable card arrow.",
  },
  {
    className: ".ae-divider / .ae-divider--label",
    description: "Plain horizontal rule and labelled separator.",
  },
  {
    className: ".ae-accordion / .ae-accordion--plain",
    description: "Boxed and plain native details accordion groups.",
  },
];
</script>

<template>
  <ComponentDocFrame
    title="Cards, dividers, and accordions"
    description="Flat 1px-bordered containers for data objects, separators between peers, and native details disclosure groups."
    package-path="@applied-entropy/vue · @applied-entropy/web · @applied-entropy/styles"
    :props-api="propsApi"
    :events-api="eventsApi"
    :slots-api="slotsApi"
    :attributes-api="attributesApi"
    :classes-api="classesApi"
  >
    <DemoStage
      title="Cards: standard and linkable"
      description="Cards stay flat with a 1px border and never nest inside other cards. Header destination links name where they go."
      surface="sunken"
      :native-html="cardAnatomyNative"
      :vue-code="cardAnatomyVue"
    >
      <template #vue>
        <div class="ae-stack">
          <AeCard title="Cache storage" more-label="All nodes" more-href="#/components/surfaces">
            <p>3.8 TB of 8 TB used across 2 disks. Eviction starts at 90%.</p>
            <template #footer>
              <p>Hit rate 87% over the last 24 hours</p>
            </template>
          </AeCard>
          <AeCard title="aperture" href="#/components/surfaces">
            <p class="ae-muted">
              Captive portal for LAN events. Check people in and get out of the way.
            </p>
          </AeCard>
        </div>
      </template>
    </DemoStage>

    <DemoStage
      title="Toned cards"
      description="Status tones colour only the 1px top border, paired with explicit text or a badge."
      surface="sunken"
      :native-html="cardTonesNative"
      :vue-code="cardTonesVue"
    >
      <template #vue>
        <div class="ae-grid--2">
          <AeCard tone="info">
            <h3 class="ae-card__title">mum-04</h3>
            <p class="ae-muted">Warming up</p>
            <AeBadge tone="accent">Syncing</AeBadge>
          </AeCard>
          <AeCard tone="success">
            <h3 class="ae-card__title">mum-01</h3>
            <p class="ae-muted">Primary cache</p>
            <AeBadge tone="success">Healthy</AeBadge>
          </AeCard>
          <AeCard tone="warning">
            <h3 class="ae-card__title">mum-02</h3>
            <p class="ae-muted">Disk 91% full</p>
            <AeBadge tone="warning">Evicting</AeBadge>
          </AeCard>
          <AeCard tone="danger">
            <h3 class="ae-card__title">mum-03</h3>
            <p class="ae-muted">No response for 6 min</p>
            <AeBadge tone="danger">Unreachable</AeBadge>
          </AeCard>
        </div>
      </template>
    </DemoStage>

    <DemoStage
      title="Dividers"
      description="Plain horizontal rule and labelled separator for peer alternatives."
      :native-html="dividerNative"
      :vue-code="dividerVue"
    >
      <template #vue>
        <div>
          <p style="margin: 0">Hosted events</p>
          <AeDivider />
          <p style="margin: 0">Self-hosted events</p>
          <AeDivider label="or" />
          <AeButton variant="ghost" block>Continue with email</AeButton>
        </div>
      </template>
    </DemoStage>

    <DemoStage
      title="Accordions"
      description="Built on native details and summary with optional exclusive group name, plain style, and vertical keyboard navigation."
      :native-html="accordionNative"
      :vue-code="accordionVue"
    >
      <template #vue>
        <div class="ae-stack">
          <AeAccordion exclusive>
            <AeAccordionItem title="Storage" icon="server" :open="true">
              <p>Disks, eviction thresholds, and the cache directory.</p>
            </AeAccordionItem>
            <AeAccordionItem title="Network" icon="network">
              <p>DNS, listen addresses, and upstream resolvers.</p>
            </AeAccordionItem>
          </AeAccordion>
          <AeAccordion plain>
            <AeAccordionItem title="What does it cost to run?">
              <p>A Pi 5 with a USB SSD handles 100 clients under 10 W.</p>
            </AeAccordionItem>
          </AeAccordion>
        </div>
      </template>
    </DemoStage>
  </ComponentDocFrame>
</template>
