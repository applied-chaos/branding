<script setup lang="ts">
import {
  AeAnchorNav,
  AeBreadcrumb,
  AeButton,
  AeButtonGroup,
  AePagination,
  AeTabs,
  type AeAnchorNavItem,
  type AeBreadcrumbItem,
  type AeTabItem,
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

const activeTab = ref("overview");
const verticalMode = ref(false);
const currentPage = ref(3);
const compactPagination = ref(false);
const activeAnchor = ref("vue-an-install");

const tabItems: AeTabItem[] = [
  { id: "overview", label: "Overview" },
  { id: "clients", label: "Clients", count: 412 },
  { id: "games", label: "Games", count: 86 },
  { id: "billing", label: "Billing", disabled: true },
];

const linkTabItems: AeTabItem[] = [
  { id: "general", label: "General", to: "#general" },
  { id: "tokens", label: "API keys", count: 2, to: "#tokens" },
  { id: "events", label: "Sign-in events", to: "#events" },
];

const breadcrumbItems: AeBreadcrumbItem[] = [
  { label: "Events", href: "#events" },
  { label: "Severn LAN 12", href: "#lan" },
  { label: "Cache", href: "#cache" },
  { label: "Steam", href: "#steam" },
  { label: "Helldivers 2", current: true },
];

const anchorItems: AeAnchorNavItem[] = [
  { id: "vue-an-install", label: "Install" },
  { id: "vue-an-dns", label: "Point your DNS" },
  { id: "vue-an-warm", label: "Warm the cache" },
];

const tabsNativeHtml = `<div class="ae-tabs">
  <div class="ae-tabs__list" role="tablist" aria-label="Node sections (Native)">
    <button class="ae-tabs__tab" type="button" role="tab" id="sc-t0" aria-controls="sc-p0" aria-selected="true">Overview</button>
    <button class="ae-tabs__tab" type="button" role="tab" id="sc-t1" aria-controls="sc-p1" aria-selected="false" tabindex="-1">Clients<span class="ae-tabs__count">412</span></button>
    <button class="ae-tabs__tab" type="button" role="tab" id="sc-t2" aria-controls="sc-p2" aria-selected="false" tabindex="-1">Games<span class="ae-tabs__count">86</span></button>
    <button class="ae-tabs__tab" type="button" role="tab" id="sc-t3" aria-controls="sc-p3" aria-selected="false" aria-disabled="true" tabindex="-1">Billing</button>
  </div>
  <div class="ae-tabs__panel" role="tabpanel" id="sc-p0" aria-labelledby="sc-t0" tabindex="0"><p style="margin:0">1.2 TB served today at an 87% hit rate.</p></div>
  <div class="ae-tabs__panel" role="tabpanel" id="sc-p1" aria-labelledby="sc-t1" tabindex="0" hidden><p style="margin:0">412 clients connected in the last hour.</p></div>
  <div class="ae-tabs__panel" role="tabpanel" id="sc-p2" aria-labelledby="sc-t2" tabindex="0" hidden><p style="margin:0">86 games cached across 2.4 TB on disk.</p></div>
  <div class="ae-tabs__panel" role="tabpanel" id="sc-p3" aria-labelledby="sc-t3" tabindex="0" hidden><p style="margin:0">Unavailable on the self-hosted plan.</p></div>
</div>`;

const tabsVueCode = `<AeTabs v-model="activeTab" :tabs="tabItems" label="Node sections" :vertical="verticalMode">
  <template #overview>1.2 TB served today at an 87% hit rate.</template>
  <template #clients>412 clients connected in the last hour.</template>
  <template #games>86 games cached across 2.4 TB on disk.</template>
</AeTabs>`;

const breadcrumbNativeHtml = `<nav class="ae-breadcrumb" aria-label="Breadcrumb (Native)">
  <ol class="ae-breadcrumb__list">
    <li class="ae-breadcrumb__item"><a href="#events">Events</a></li>
    <li class="ae-breadcrumb__item"><button class="ae-breadcrumb__more" type="button" aria-label="Show 2 hidden levels"><i class="ae-i ae-i-dots" aria-hidden="true"></i></button></li>
    <li class="ae-breadcrumb__item"><a href="#steam"><span class="ae-breadcrumb__text" title="Steam">Steam</span></a></li>
    <li class="ae-breadcrumb__item"><span class="ae-breadcrumb__current" aria-current="page"><span class="ae-breadcrumb__text" title="Helldivers 2">Helldivers 2</span></span></li>
  </ol>
</nav>`;

const breadcrumbContextItems: AeBreadcrumbItem[] = [
  { label: "Overview", href: "#overview" },
  { label: "Capacity", href: "#capacity" },
  { label: "Quota allocations" },
];

const breadcrumbContextNativeHtml = `<div class="ae-app ae-app--navbar">
  <header class="ae-app__header">
    <div class="ae-navbar__crumbs">
      <nav class="ae-breadcrumb" aria-label="Breadcrumb with context (Native)">
        <ol class="ae-breadcrumb__list">
          <li class="ae-breadcrumb__item ae-breadcrumb__item--context"><a href="#account"><span class="ae-breadcrumb__text" title="severn-lan">severn-lan</span></a></li>
          <li class="ae-breadcrumb__item"><a href="#overview">Overview</a></li>
          <li class="ae-breadcrumb__item"><a href="#capacity">Capacity</a></li>
          <li class="ae-breadcrumb__item"><span class="ae-breadcrumb__current" aria-current="page">Quota allocations</span></li>
        </ol>
      </nav>
    </div>
  </header>
</div>`;
const breadcrumbContextVueCode = `<AeBreadcrumb :items="breadcrumbItems" context="severn-lan" context-href="#account" />`;

const breadcrumbVueCode = `<AeBreadcrumb :items="breadcrumbItems" :max-items="3" truncate />`;

const paginationNativeHtml = `<nav class="ae-pagination" aria-label="Pagination (Native)">
  <p class="ae-pagination__summary">Showing 51 to 75 of 300 clients</p>
  <ul class="ae-pagination__list">
    <li><a class="ae-pagination__link ae-pagination__link--edge" href="#prev" rel="prev" aria-label="Previous page"><i class="ae-i ae-i-chevron-left ae-i--sm" aria-hidden="true"></i><span class="ae-pagination__label">Previous</span></a></li>
    <li><a class="ae-pagination__link" href="#p1" aria-label="Page 1">1</a></li>
    <li><a class="ae-pagination__link ae-pagination__link--optional" href="#p2" aria-label="Page 2">2</a></li>
    <li><a class="ae-pagination__link" href="#p3" aria-current="page" aria-label="Page 3, current page">3</a></li>
    <li><a class="ae-pagination__link" href="#p4" aria-label="Page 4">4</a></li>
    <li><span class="ae-pagination__gap"><i class="ae-i ae-i-dots ae-i--sm" aria-hidden="true"></i><span class="ae-visually-hidden">More pages</span></span></li>
    <li><a class="ae-pagination__link" href="#p12" aria-label="Page 12">12</a></li>
    <li><a class="ae-pagination__link ae-pagination__link--edge" href="#next" rel="next" aria-label="Next page"><span class="ae-pagination__label">Next</span><i class="ae-i ae-i-chevron-right ae-i--sm" aria-hidden="true"></i></a></li>
  </ul>
</nav>`;

const paginationVueCode = `<AePagination
  v-model="currentPage"
  :total-pages="12"
  :total-items="300"
  :page-size="25"
  item-label="clients"
  :compact="compactPagination"
/>`;

const anchorNativeHtml = `<div style="display:grid;grid-template-columns:minmax(150px,180px) minmax(0,1fr);gap:16px;align-items:start">
  <nav class="ae-anchor-nav" aria-label="On this page (Native)" data-ae-spy="sc-native-spy-pane">
    <p class="ae-anchor-nav__title">On this page</p>
    <ul>
      <li><a href="#nat-an-install" aria-current="location">Install</a></li>
      <li><a href="#nat-an-dns">Point your DNS</a></li>
      <li><a href="#nat-an-warm">Warm the cache</a></li>
    </ul>
  </nav>
  <div id="sc-native-spy-pane" tabindex="0" aria-label="Setup guide (Native)" style="height:180px;overflow:auto;background:var(--ae-panel);border:1px solid var(--ae-border);border-radius:var(--ae-radius-card);padding:16px">
    <section id="nat-an-install" style="min-height:130px"><h3 style="margin:0 0 4px;font-size:15px">Install</h3><p class="ae-muted" style="margin:0">Mount a dedicated NVMe volume at /data.</p></section>
    <section id="nat-an-dns" style="min-height:130px"><h3 style="margin:0 0 4px;font-size:15px">Point your DNS</h3><p class="ae-muted" style="margin:0">Serve DHCP clients through lancache-dns.</p></section>
    <section id="nat-an-warm" style="min-height:130px"><h3 style="margin:0 0 4px;font-size:15px">Warm the cache</h3><p class="ae-muted" style="margin:0">Prefill the top titles before doors open.</p></section>
  </div>
</div>`;

const anchorVueCode = `<AeAnchorNav
  v-model:active-id="activeAnchor"
  :items="anchorItems"
  container="vue-spy-pane"
  sticky
/>`;

const apiProps: ApiPropRow[] = [
  {
    name: "tabs / vertical (AeTabs)",
    type: "AeTabItem[] / boolean",
    default: "required / false",
    description:
      "Switches between panel mode (roving focus) and link mode (when any tab has to or href).",
  },
  {
    name: "items / maxItems / truncate (AeBreadcrumb)",
    type: "AeBreadcrumbItem[] / number / boolean",
    default: "required / undefined / false",
    description: "Slash-separated hierarchy with optional middle collapse and 24ch truncation.",
  },
  {
    name: "context / contextHref / contextTo (AeBreadcrumb)",
    type: "string / string / AeLinkLocation",
    default: "undefined",
    description:
      "Account or workspace shown first in an app header while the sidebar is hidden. Not counted by maxItems.",
  },
  {
    name: "totalPages / compact / totalItems / pageSize (AePagination)",
    type: "number / boolean",
    default: "required / false",
    description: "Generates page ranges via computePaginationRange and optional summary text.",
  },
  {
    name: "items / container / sticky / offset (AeAnchorNav)",
    type: "AeAnchorNavItem[] / HTMLElement | string",
    default: "required / null / false / 100",
    description:
      "Scroll-spy table of contents marking the visible heading with aria-current=location.",
  },
];

const apiEvents: ApiEventRow[] = [
  { name: "update:modelValue (AeTabs)", payload: "string", description: "Selected tab ID." },
  {
    name: "expand (AeBreadcrumb)",
    payload: "[]",
    description: "Emitted when collapsed levels are expanded.",
  },
  {
    name: "update:modelValue / change (AePagination)",
    payload: "number",
    description: "Selected page number.",
  },
  {
    name: "update:activeId (AeAnchorNav)",
    payload: "string",
    description: "Active section ID tracked by scroll spy.",
  },
];

const apiSlots: ApiSlotRow[] = [
  {
    name: "#<tab.id> (AeTabs)",
    description: "Panel content slot corresponding to each tab ID in panel mode.",
  },
];

const apiAttributes: ApiAttributeRow[] = [
  {
    attribute: 'role="tablist" / role="tab"',
    values: "tablist | tab",
    description: "Auto-wired by @applied-entropy/web with Arrow, Home, and End roving focus.",
  },
  {
    attribute: "data-ae-spy",
    values: 'element-id | ""',
    description:
      "Scroll container ID (or empty for viewport) tracked by IntersectionObserver + scroll.",
  },
  {
    attribute: "aria-current",
    values: '"page" | "location"',
    description: "Pairs the 2px cyan edge/underline with assistive state.",
  },
];

const apiClasses: ApiClassRow[] = [
  {
    className: ".ae-tabs / --vertical",
    description: "Horizontal or vertical tabs (stacks cleanly on narrow screens).",
  },
  {
    className: ".ae-breadcrumb",
    description: "Slash-separated trail with no icons and bold current page.",
  },
  {
    className: ".ae-breadcrumb__item--context",
    description:
      "First item, shown only in an app header 860px wide or less; hides the middle levels at 480px or less.",
  },
  {
    className: ".ae-pagination / --compact",
    description:
      "Numbered page bar or compact previous/status/next row. At the first or last page, make the edge a button with aria-disabled=true and tabindex=-1: a link without href cannot carry an aria-label.",
  },
  {
    className: ".ae-anchor-nav / --sticky / .ae-doc",
    description: "In-page table of contents and 2-column doc layout helper.",
  },
];
</script>

<template>
  <ComponentDocFrame
    title="Tabs, breadcrumbs, pagination, and anchor nav"
    description="Wayfinding controls sharing the 2px cyan current-item rule, headless roving focus, page-range calculation, and scroll spy. Overflowing tab lists scroll the selected tab into view and fade the edge that has more tabs. Shortened breadcrumb names get their full text as a title."
    package-path="@applied-entropy/styles · @applied-entropy/core · @applied-entropy/web · @applied-entropy/vue"
    :props-api="apiProps"
    :events-api="apiEvents"
    :slots-api="apiSlots"
    :attributes-api="apiAttributes"
    :classes-api="apiClasses"
  >
    <DemoStage
      title="Tabs (panel and link modes)"
      description="Panel tabs support Arrow, Home, and End roving focus while skipping disabled tabs. Link tabs use useLinkComponent() and mark the current route with aria-current=page."
      :native-html="tabsNativeHtml"
      :vue-code="tabsVueCode"
    >
      <template #controls>
        <AeButtonGroup label="Orientation">
          <AeButton variant="ghost" size="sm" :pressed="!verticalMode" @click="verticalMode = false"
            >Horizontal</AeButton
          >
          <AeButton variant="ghost" size="sm" :pressed="verticalMode" @click="verticalMode = true"
            >Vertical</AeButton
          >
        </AeButtonGroup>
      </template>
      <template #vue>
        <div class="ae-stack">
          <AeTabs
            v-model="activeTab"
            :tabs="tabItems"
            :vertical="verticalMode"
            label="Node sections (Vue)"
          >
            <template #overview
              ><p style="margin: 0">1.2 TB served today at an 87% hit rate.</p></template
            >
            <template #clients
              ><p style="margin: 0">412 clients connected in the last hour.</p></template
            >
            <template #games
              ><p style="margin: 0">86 games cached across 2.4 TB on disk.</p></template
            >
            <template #billing
              ><p style="margin: 0">Unavailable on the self-hosted plan.</p></template
            >
          </AeTabs>
          <AeTabs model-value="tokens" :tabs="linkTabItems" label="Account link tabs (Vue)" />
        </div>
      </template>
    </DemoStage>

    <DemoStage
      title="Breadcrumb (collapsed and truncated)"
      description="Slashes between levels, no icons, bold current page, optional middle collapse button, and ellipsis truncation."
      :native-html="breadcrumbNativeHtml"
      :vue-code="breadcrumbVueCode"
    >
      <template #vue>
        <AeBreadcrumb :items="breadcrumbItems" :max-items="3" truncate label="Breadcrumb (Vue)" />
      </template>
    </DemoStage>

    <DemoStage
      title="Breadcrumb with context"
      description="In an app header, the account or workspace comes first while the sidebar is hidden (860px or less). At 480px or less only the context and the current page show. Resize the window to see it."
      :native-html="breadcrumbContextNativeHtml"
      :vue-code="breadcrumbContextVueCode"
    >
      <template #vue>
        <div class="ae-app ae-app--navbar">
          <header class="ae-app__header">
            <div class="ae-navbar__crumbs">
              <AeBreadcrumb
                :items="breadcrumbContextItems"
                context="severn-lan"
                context-href="#account"
                label="Breadcrumb with context (Vue)"
              />
            </div>
          </header>
        </div>
      </template>
    </DemoStage>

    <DemoStage
      title="Pagination (default and compact)"
      description="Always keeps first, last, current, and immediate neighbours; previous and next stay in place and disable at ends."
      :native-html="paginationNativeHtml"
      :vue-code="paginationVueCode"
      stacked
    >
      <template #controls>
        <AeButtonGroup label="Density">
          <AeButton
            variant="ghost"
            size="sm"
            :pressed="!compactPagination"
            @click="compactPagination = false"
            >Default</AeButton
          >
          <AeButton
            variant="ghost"
            size="sm"
            :pressed="compactPagination"
            @click="compactPagination = true"
            >Compact</AeButton
          >
        </AeButtonGroup>
      </template>
      <template #vue>
        <AePagination
          v-model="currentPage"
          :total-pages="12"
          :total-items="300"
          :page-size="25"
          item-label="clients"
          :compact="compactPagination"
          label="Pagination (Vue)"
        />
      </template>
    </DemoStage>

    <DemoStage
      title="Anchor nav (scroll spy)"
      description="Tracks the active section in view and moves the 2px cyan left edge and aria-current=location automatically."
      :native-html="anchorNativeHtml"
      :vue-code="anchorVueCode"
      surface="sunken"
    >
      <template #vue>
        <div
          style="
            display: grid;
            grid-template-columns: minmax(150px, 180px) minmax(0, 1fr);
            gap: 16px;
            align-items: start;
          "
        >
          <AeAnchorNav
            v-model:active-id="activeAnchor"
            :items="anchorItems"
            container="sc-vue-spy-pane"
            label="On this page (Vue)"
          />
          <div
            id="sc-vue-spy-pane"
            tabindex="0"
            aria-label="Setup guide (Vue)"
            style="
              height: 180px;
              overflow: auto;
              background: var(--ae-panel);
              border: 1px solid var(--ae-border);
              border-radius: var(--ae-radius-card);
              padding: 16px;
            "
          >
            <section id="vue-an-install" style="min-height: 130px">
              <h3 style="margin: 0 0 4px; font-size: 15px">Install</h3>
              <p class="ae-muted" style="margin: 0">Mount a dedicated NVMe volume at /data.</p>
            </section>
            <section id="vue-an-dns" style="min-height: 130px">
              <h3 style="margin: 0 0 4px; font-size: 15px">Point your DNS</h3>
              <p class="ae-muted" style="margin: 0">Serve DHCP clients through lancache-dns.</p>
            </section>
            <section id="vue-an-warm" style="min-height: 130px">
              <h3 style="margin: 0 0 4px; font-size: 15px">Warm the cache</h3>
              <p class="ae-muted" style="margin: 0">Prefill the top titles before doors open.</p>
            </section>
          </div>
        </div>
      </template>
    </DemoStage>
  </ComponentDocFrame>
</template>
