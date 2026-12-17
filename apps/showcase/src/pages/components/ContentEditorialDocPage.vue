<script setup lang="ts">
import "@applied-entropy/styles/content";
import { AeButton } from "@applied-entropy/vue";
import {
  AeChangelog,
  AeFootnotes,
  AeHowTo,
  AeInvoice,
  AePlan,
  AePricing,
  AeQuote,
} from "@applied-entropy/vue/content";
import type { AeInitHandle } from "@applied-entropy/web";
import { initContent } from "@applied-entropy/web/content";
import { onBeforeUnmount, ref } from "vue";
import ComponentDocFrame from "../../components/ComponentDocFrame.vue";
import DemoStage from "../../components/DemoStage.vue";
import type {
  ApiAttributeRow,
  ApiClassRow,
  ApiEventRow,
  ApiPropRow,
} from "../../components/apiTypes.js";

const contentHandles: AeInitHandle[] = [];
const billingInterval = ref<"monthly" | "annual">("monthly");

function onNativeReady(host: HTMLElement): void {
  contentHandles.push(initContent(host));
}

onBeforeUnmount(() => {
  while (contentHandles.length > 0) {
    contentHandles.pop()?.destroy();
  }
});

const pricingNative = `<div class="ae-pricing-group">
  <div class="ae-pricing__interval">
    <div class="ae-segmented" role="radiogroup" aria-label="Native billing interval">
      <label><input type="radio" name="native-interval" value="monthly" checked>Monthly</label>
      <label><input type="radio" name="native-interval" value="annual">Annual</label>
    </div>
  </div>
  <div class="ae-pricing ae-pricing--compact">
    <article class="ae-plan ae-plan--current" aria-labelledby="np-home">
      <h3 class="ae-plan__name" id="np-home">Home <span class="ae-badge">Current</span></h3>
      <p class="ae-plan__price">£0 <small>forever</small></p>
      <p class="ae-plan__note">No card needed.</p>
      <ul class="ae-plan__features"><li><i class="ae-i ae-i-check" aria-hidden="true"></i>1 cache node</li></ul>
      <div class="ae-plan__action"><button class="ae-btn ae-btn--ghost" type="button" disabled>Current plan</button></div>
    </article>
    <article class="ae-plan ae-plan--featured ae-ribbon-host" aria-labelledby="np-event">
      <span class="ae-ribbon">Popular</span>
      <h3 class="ae-plan__name" id="np-event">Event</h3>
      <p class="ae-plan__price" data-interval="monthly">£29 <small>a month</small></p>
      <p class="ae-plan__price" data-interval="annual">£290 <small>a year</small></p>
      <p class="ae-plan__note" data-interval="monthly">Or £290 a year, 2 months free.</p>
      <p class="ae-plan__note" data-interval="annual">Works out to £24.17 a month.</p>
      <ul class="ae-plan__features"><li><i class="ae-i ae-i-check" aria-hidden="true"></i>3 cache nodes</li></ul>
      <div class="ae-plan__action"><button class="ae-btn ae-btn--primary" type="button">Choose Event</button></div>
    </article>
  </div>
</div>`;

const pricingVue = `<AePricing v-model="billingInterval" compact grouped>
  <AePlan name="Home" current badge="Current" price="£0" period="forever" note="No card needed." :features="['1 cache node']">
    <template #action><AeButton variant="ghost" disabled>Current plan</AeButton></template>
  </AePlan>
  <AePlan
    name="Event"
    featured
    ribbon="Popular"
    monthly-price="£29"
    monthly-period="a month"
    annual-price="£290"
    annual-period="a year"
    monthly-note="Or £290 a year, 2 months free."
    annual-note="Works out to £24.17 a month."
    :features="['3 cache nodes']"
  >
    <template #action><AeButton variant="primary">Choose Event</AeButton></template>
  </AePlan>
</AePricing>`;

const invoiceNative = `<article class="ae-invoice" aria-labelledby="native-inv-title">
  <header class="ae-invoice__head">
    <div>
      <h3 class="ae-invoice__title" id="native-inv-title">Invoice</h3>
      <p class="ae-invoice__ref">INV-2026-0147</p>
    </div>
    <div>
      <button class="ae-btn ae-btn--ghost ae-btn--sm" type="button" data-ae-print>
        <i class="ae-i ae-i-download" aria-hidden="true"></i>Print or save as PDF
      </button>
    </div>
  </header>
  <div class="ae-invoice__parties">
    <div><h3>From</h3><p>Applied Entropy<br>billing@example.net</p></div>
    <div><h3>Billed to</h3><p>Northern LAN Collective<br>accounts@example.net</p></div>
  </div>
  <table>
    <thead><tr><th scope="col">Description</th><th scope="col">Qty</th><th scope="col">Unit</th><th scope="col">Amount</th></tr></thead>
    <tbody>
      <tr><td>Event plan, Northern LAN 12</td><td>1</td><td>£29.00</td><td>£29.00</td></tr>
      <tr><td>Extra cache node</td><td>2</td><td>£10.00</td><td>£20.00</td></tr>
      <tr><td>Cache warming, Steam depots</td><td>1</td><td>£15.00</td><td>£15.00</td></tr>
    </tbody>
  </table>
  <dl class="ae-invoice__totals">
    <div><dt>Subtotal</dt><dd>£64.00</dd></div>
    <div><dt>VAT (20%)</dt><dd>£12.80</dd></div>
    <div class="ae-invoice__due"><dt>Amount due</dt><dd>£76.80</dd></div>
  </dl>
  <p class="ae-invoice__note">Pay by bank transfer. Quote the invoice number.</p>
</article>`;

const invoiceVue = `<AeInvoice
  reference="INV-2026-0147"
  heading-tag="h3"
  :parties="[
    { heading: 'From', lines: ['Applied Entropy', 'billing@example.net'] },
    { heading: 'Billed to', lines: ['Northern LAN Collective', 'accounts@example.net'] },
  ]"
  :items="[
    { description: 'Event plan, Northern LAN 12', quantity: 1, unitPrice: 29 },
    { description: 'Extra cache node', quantity: 2, unitPrice: 10 },
    { description: 'Cache warming, Steam depots', quantity: 1, unitPrice: 15 },
  ]"
  :tax-rate="0.2"
  tax-label="VAT (20%)"
  note="Pay by bank transfer. Quote the invoice number."
/>`;

const changelogNative = `<ol class="ae-changelog">
  <li>
    <article class="ae-changelog__entry">
      <div class="ae-changelog__meta">
        <h3 class="ae-changelog__version">v2.4.0</h3>
        <time class="ae-changelog__date" datetime="2026-11-18">18 Nov 2026</time>
      </div>
      <div class="ae-changelog__body">
        <h4>Added</h4>
        <ul><li>Cache warming for Steam depots from an app ID list</li></ul>
        <h4>Fixed</h4>
        <ul><li>Upstream IPv6 resolver fallback stalling Epic downloads</li></ul>
      </div>
    </article>
  </li>
</ol>`;

const changelogVue = `<AeChangelog
  :entries="[
    {
      version: 'v2.4.0',
      date: '18 Nov 2026',
      datetime: '2026-11-18',
      sections: [
        { title: 'Added', items: ['Cache warming for Steam depots from an app ID list'] },
        { title: 'Fixed', items: ['Upstream IPv6 resolver fallback stalling Epic downloads'] },
      ],
    },
  ]"
/>`;

const quoteHowtoFootnotesNative = `<div class="ae-stack">
  <figure class="ae-quote">
    <blockquote class="ae-quote__text">
      <p>We ran 180 players off two nodes and the uplink graph was flat after the first hour.</p>
    </blockquote>
    <figcaption class="ae-quote__cite">
      <span class="ae-avatar ae-avatar--sm" aria-hidden="true">JB</span>
      <span><b>Jo Baker</b>Comment on lancache issue 214 <span class="ae-badge" style="margin-left:6px">Demo</span></span>
    </figcaption>
  </figure>

  <ol class="ae-howto">
    <li><h3>A client asks for a game</h3><p>DNS points the CDN hostname at the local cache node.</p></li>
    <li><h3>The node checks its disk</h3><p>Matching slices stream at full LAN speed.</p></li>
  </ol>

  <article class="ae-prose">
    <p>Reading measure stays capped at 70ch only inside <code>.ae-prose</code><sup><a id="sc-n-ref1" href="#sc-n-fn1" aria-label="Footnote 1">1</a></sup>.</p>
    <aside class="ae-footnotes" aria-label="Native article footnotes">
      <ol><li id="sc-n-fn1">Measured across three regional LANs. <a href="#sc-n-ref1" aria-label="Back to text">Back</a></li></ol>
    </aside>
  </article>
</div>`;

const quoteHowtoFootnotesVue = `<AeQuote
  quote="We ran 180 players off two nodes and the uplink graph was flat after the first hour."
  author="Jo Baker"
  source="Comment on lancache issue 214"
  avatar-initials="JB"
  badge="Demo"
/>

<AeHowTo
  :steps="[
    { title: 'A client asks for a game', description: 'DNS points the CDN hostname at the local cache node.' },
    { title: 'The node checks its disk', description: 'Matching slices stream at full LAN speed.' },
  ]"
/>

<article class="ae-prose">
  <p>Reading measure stays capped at 70ch only inside <code>.ae-prose</code>.</p>
  <AeFootnotes label="Vue article footnotes" :items="[{ id: 'sc-v-fn1', text: 'Measured across three regional LANs.' }]" />
</article>`;

const propsApi: ApiPropRow[] = [
  {
    name: "compact / grouped / v-model (AePricing)",
    type: 'boolean | "monthly" | "annual"',
    description: "Responsive plan grid with optional compact columns and billing interval switch.",
  },
  {
    name: "featured / current / ribbon / monthlyPrice / annualPrice (AePlan)",
    type: "boolean | string",
    description:
      "Individual pricing tier with featured cyan outline, current sunken surface, and interval pricing.",
  },
  {
    name: "items / taxRate / discount / currency / printable (AeInvoice)",
    type: "AeInvoiceLineItem[] | number | string | boolean",
    description:
      "Computes line totals, subtotal, tax, and amount due via @applied-entropy/core/content.",
  },
  {
    name: "entries (AeChangelog)",
    type: "AeChangelogEntry[]",
    description: "Sticky release metadata alongside structured Added/Changed/Fixed lists.",
  },
  {
    name: "quote / author / source / badge (AeQuote)",
    type: "string",
    description: "Flat bordered quotation card with attribution and optional avatar.",
  },
  {
    name: "steps (AeHowTo) · items (AeFootnotes)",
    type: "AeHowToStep[] | AeFootnoteItem[]",
    description: "Ordered numbered process steps and target-highlighted article footnotes.",
  },
];

const eventsApi: ApiEventRow[] = [
  {
    name: "print (AeInvoice) / ae:print (Native)",
    payload: "void",
    description: "Fires when the print button invokes window.print() or a custom printHandler.",
  },
];

const attributesApi: ApiAttributeRow[] = [
  {
    attribute: "data-ae-print",
    description:
      "Triggers printInvoice() when initialised via initContent(root); hidden in @media print.",
  },
  {
    attribute: 'data-interval="monthly|annual"',
    description: "Pure CSS :has() visibility toggle driven by billing interval radio inputs.",
  },
];

const classesApi: ApiClassRow[] = [
  {
    className: ".ae-pricing / --compact / .ae-pricing-group / .ae-plan / --featured / --current",
    description: "Flat pricing cards and CSS-driven interval groups.",
  },
  {
    className: ".ae-invoice / __head / __parties / __totals / __due",
    description: "Print-friendly invoice document dropping chrome in @media print.",
  },
  {
    className: ".ae-changelog / .ae-quote / .ae-howto / .ae-footnotes",
    description: "Release history, quotations, numbered step flows, and footnotes.",
  },
];
</script>

<template>
  <ComponentDocFrame
    title="Pricing, invoices, changelog, quotes, and prose"
    description="Editorial and commercial content patterns with tabular numerals, print-friendly invoices, and reading measure capped strictly on .ae-prose."
    package-path="@applied-entropy/vue/content · @applied-entropy/web/content · @applied-entropy/core/content"
    :props-api="propsApi"
    :events-api="eventsApi"
    :attributes-api="attributesApi"
    :classes-api="classesApi"
  >
    <DemoStage
      title="Pricing and plans (compact, grouped, featured, current)"
      description="Featured plans take a 1px cyan border and the single primary action; current plans sit sunken. Billing interval switches work with pure CSS :has()."
      stacked
      :native-html="pricingNative"
      :vue-code="pricingVue"
    >
      <template #vue>
        <AePricing v-model="billingInterval" compact grouped interval-label="Vue billing interval">
          <AePlan
            name="Home"
            current
            badge="Current"
            price="£0"
            period="forever"
            note="No card needed."
            :features="['1 cache node']"
          >
            <template #action>
              <AeButton variant="ghost" disabled>Current plan</AeButton>
            </template>
          </AePlan>
          <AePlan
            name="Event"
            featured
            ribbon="Popular"
            monthly-price="£29"
            monthly-period="a month"
            annual-price="£290"
            annual-period="a year"
            monthly-note="Or £290 a year, 2 months free."
            annual-note="Works out to £24.17 a month."
            :features="['3 cache nodes']"
          >
            <template #action>
              <AeButton variant="primary">Choose Event</AeButton>
            </template>
          </AePlan>
        </AePricing>
      </template>
    </DemoStage>

    <DemoStage
      title="Invoice (print-friendly with live print trigger)"
      description="Tabular numerals right-aligned, amount due set in Display, and @media print strips borders and hides [data-ae-print]."
      surface="sunken"
      stacked
      :native-html="invoiceNative"
      :vue-code="invoiceVue"
      @native-ready="onNativeReady"
    >
      <template #vue>
        <AeInvoice
          reference="INV-2026-0147"
          heading-tag="h3"
          :parties="[
            { heading: 'From', lines: ['Applied Entropy', 'billing@example.net'] },
            { heading: 'Billed to', lines: ['Northern LAN Collective', 'accounts@example.net'] },
          ]"
          :items="[
            { description: 'Event plan, Northern LAN 12', quantity: 1, unitPrice: 29 },
            { description: 'Extra cache node', quantity: 2, unitPrice: 10 },
            { description: 'Cache warming, Steam depots', quantity: 1, unitPrice: 15 },
          ]"
          :tax-rate="0.2"
          tax-label="VAT (20%)"
          note="Pay by bank transfer. Quote the invoice number."
        />
      </template>
    </DemoStage>

    <DemoStage
      title="Changelog"
      description="Sticky version and date column on wide screens beside quiet section headings."
      :native-html="changelogNative"
      :vue-code="changelogVue"
    >
      <template #vue>
        <AeChangelog
          :entries="[
            {
              version: 'v2.4.0',
              date: '18 Nov 2026',
              datetime: '2026-11-18',
              sections: [
                {
                  title: 'Added',
                  items: ['Cache warming for Steam depots from an app ID list'],
                },
                {
                  title: 'Fixed',
                  items: ['Upstream IPv6 resolver fallback stalling Epic downloads'],
                },
              ],
            },
          ]"
        />
      </template>
    </DemoStage>

    <DemoStage
      title="Quote, HowTo, and Footnotes"
      description="Flat quotes, ordered setup flows (.ae-howto), and target-highlighted footnotes inside 70ch .ae-prose."
      :native-html="quoteHowtoFootnotesNative"
      :vue-code="quoteHowtoFootnotesVue"
    >
      <template #vue>
        <div class="ae-stack">
          <AeQuote
            quote="We ran 180 players off two nodes and the uplink graph was flat after the first hour."
            author="Jo Baker"
            source="Comment on lancache issue 214"
            avatar-initials="JB"
            badge="Demo"
          />

          <AeHowTo
            :steps="[
              {
                title: 'A client asks for a game',
                description: 'DNS points the CDN hostname at the local cache node.',
              },
              {
                title: 'The node checks its disk',
                description: 'Matching slices stream at full LAN speed.',
              },
            ]"
          />

          <article class="ae-prose">
            <p>
              Reading measure stays capped at 70ch only inside <code>.ae-prose</code>
              <sup><a id="sc-v-ref1" href="#sc-v-fn1" aria-label="Footnote 1">1</a></sup
              >.
            </p>
            <AeFootnotes
              label="Vue article footnotes"
              :items="[
                {
                  id: 'sc-v-fn1',
                  text: 'Measured across three regional LANs.',
                  backHref: '#sc-v-ref1',
                },
              ]"
            />
          </article>
        </div>
      </template>
    </DemoStage>
  </ComponentDocFrame>
</template>
