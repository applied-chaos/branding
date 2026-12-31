<script setup lang="ts">
import type { AeRailMode } from "@applied-entropy/core";
import {
  AeAppShell,
  AeButton,
  AeButtonGroup,
  AeNavbar,
  AeSidebar,
  AeSkipLink,
  AeSubnav,
  type AeNavItem,
  type AeSidebarSection,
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

const inkTone = ref(false);
const railMode = ref<AeRailMode>("toggle");
const noPeek = ref(false);

const navItems: AeNavItem[] = [
  { id: "overview", label: "Overview", icon: "layout-dashboard", href: "#overview", current: true },
  { id: "nodes", label: "Nodes", icon: "server", href: "#nodes" },
  { id: "clients", label: "Clients", icon: "users", href: "#clients" },
  { id: "settings", label: "Settings", icon: "settings", href: "#settings" },
];

const subnavItems: AeNavItem[] = [
  { id: "sub-overview", label: "Overview", href: "#sub-overview" },
  { id: "sub-games", label: "Games", href: "#sub-games", current: true },
  { id: "sub-storage", label: "Storage", href: "#sub-storage" },
  { id: "sub-upstreams", label: "Upstreams", href: "#sub-upstreams" },
];

const sidebarSections: AeSidebarSection[] = [
  {
    id: "cache",
    heading: "Cache",
    items: [
      {
        id: "s-overview",
        label: "Overview",
        icon: "layout-dashboard",
        href: "#s-overview",
        current: true,
      },
      { id: "s-nodes", label: "Cache nodes", icon: "server", href: "#s-nodes" },
      { id: "s-clients", label: "Clients", icon: "users", href: "#s-clients" },
    ],
  },
  {
    id: "network",
    heading: "Network",
    items: [
      { id: "s-dns", label: "Upstream DNS", icon: "world", href: "#s-dns" },
      {
        id: "s-logs",
        label: "Logs",
        icon: "terminal-2",
        href: "#s-logs",
        badge: 3,
        badgeAccent: true,
      },
    ],
  },
];

const navbarNativeHtml = computed(
  () => `<header class="ae-navbar${inkTone.value ? " ae-navbar--ink" : ""}">
  <hr class="ae-spectrum-rule">
  <div class="ae-navbar__inner">
    <a class="ae-navbar__brand ae-navbar__brand--mark" href="#home"><span>lancache</span></a>
    <nav class="ae-navbar__collapse" id="sc-nb-native" aria-label="Navbar links (Native)">
      <ul class="ae-navbar__links">
        <li><a href="#overview" aria-current="page"><i class="ae-i ae-i-layout-dashboard" aria-hidden="true"></i>Overview</a></li>
        <li><a href="#nodes"><i class="ae-i ae-i-server" aria-hidden="true"></i>Nodes</a></li>
        <li><a href="#clients"><i class="ae-i ae-i-users" aria-hidden="true"></i>Clients</a></li>
        <li><a href="#settings"><i class="ae-i ae-i-settings" aria-hidden="true"></i>Settings</a></li>
      </ul>
    </nav>
    <button class="ae-btn ae-btn--icon ae-btn--quiet ae-navbar__toggle" type="button" data-ae-toggle="sc-nb-native" aria-controls="sc-nb-native" aria-expanded="false" aria-label="Menu"><i class="ae-i ae-i-menu-2" aria-hidden="true"></i></button>
  </div>
</header>
<nav class="ae-subnav" aria-label="Secondary links (Native)">
  <div class="ae-subnav__inner">
    <ul class="ae-subnav__list">
      <li><a href="#sub-overview">Overview</a></li>
      <li><a href="#sub-games" aria-current="page">Games</a></li>
      <li><a href="#sub-storage">Storage</a></li>
      <li><a href="#sub-upstreams">Upstreams</a></li>
    </ul>
    <div class="ae-subnav__end"><button class="ae-btn ae-btn--sm ae-btn--ghost" type="button">Purge cache</button></div>
  </div>
</nav>`,
);

const navbarVueCode = computed(
  () => `<AeNavbar
  brand-label="lancache"
  brand-href="#home"
  brand-mark
  spectrum
  :ink="${inkTone.value}"
  :items="navItems"
/>
<AeSubnav :items="subnavItems" label="Section navigation">
  <template #end>
    <AeButton variant="ghost" size="sm">Purge cache</AeButton>
  </template>
</AeSubnav>`,
);

const sidebarNativeHtml = computed(
  () => `<div style="display:flex;gap:16px;height:360px">
  <nav class="ae-sidebar${inkTone.value ? " ae-sidebar--ink" : ""}" aria-label="Sidebar full (Native)">
    <div class="ae-sidebar__body">
      <details class="ae-sidebar__section" open>
        <summary class="ae-sidebar__heading">Cache</summary>
        <ul class="ae-sidebar__list">
          <li><a class="ae-sidebar__link" href="#s-overview" aria-current="page"><i class="ae-i ae-i-layout-dashboard ae-sidebar__icon" aria-hidden="true"></i><span class="ae-sidebar__label">Overview</span></a></li>
          <li><a class="ae-sidebar__link" href="#s-nodes"><i class="ae-i ae-i-server ae-sidebar__icon" aria-hidden="true"></i><span class="ae-sidebar__label">Cache nodes</span></a></li>
          <li><a class="ae-sidebar__link" href="#s-clients"><i class="ae-i ae-i-users ae-sidebar__icon" aria-hidden="true"></i><span class="ae-sidebar__label">Clients</span></a></li>
        </ul>
      </details>
      <details class="ae-sidebar__section" open>
        <summary class="ae-sidebar__heading">Network</summary>
        <ul class="ae-sidebar__list">
          <li><a class="ae-sidebar__link" href="#s-dns"><i class="ae-i ae-i-world ae-sidebar__icon" aria-hidden="true"></i><span class="ae-sidebar__label">Upstream DNS</span></a></li>
          <li><a class="ae-sidebar__link" href="#s-logs"><i class="ae-i ae-i-terminal-2 ae-sidebar__icon" aria-hidden="true"></i><span class="ae-sidebar__label">Logs</span><span class="ae-sidebar__badge ae-sidebar__badge--accent">3</span></a></li>
        </ul>
      </details>
    </div>
  </nav>
  <nav class="ae-sidebar ae-sidebar--rail" aria-label="Sidebar rail (Native)">
    <div class="ae-sidebar__body">
      <ul class="ae-sidebar__list">
        <li><a class="ae-sidebar__link" href="#s-overview" aria-current="page" title="Overview"><i class="ae-i ae-i-layout-dashboard ae-sidebar__icon" aria-hidden="true"></i><span class="ae-sidebar__label">Overview</span></a></li>
        <li><a class="ae-sidebar__link" href="#s-nodes" title="Cache nodes"><i class="ae-i ae-i-server ae-sidebar__icon" aria-hidden="true"></i><span class="ae-sidebar__label">Cache nodes</span></a></li>
        <li><a class="ae-sidebar__link" href="#s-logs" title="Logs"><i class="ae-i ae-i-terminal-2 ae-sidebar__icon" aria-hidden="true"></i><span class="ae-sidebar__label">Logs</span><span class="ae-sidebar__badge ae-sidebar__badge--accent">3</span></a></li>
      </ul>
    </div>
  </nav>
</div>`,
);

const sidebarVueCode = computed(
  () => `<AeSidebar :sections="sidebarSections" :ink="${inkTone.value}" label="Main navigation" />
<AeSidebar :items="railItems" rail label="Rail navigation" />`,
);

const railClassSuffix = computed(() => {
  const parts: string[] = [];
  if (railMode.value === "always") {
    parts.push("ae-app--rail");
  } else if (railMode.value === "auto") {
    parts.push("ae-app--rail-auto");
  }
  if (noPeek.value) {
    parts.push("ae-app--rail-nopeek");
  }
  return parts.length > 0 ? ` ${parts.join(" ")}` : "";
});

const shellNativeHtml = computed(
  () => `<div class="ae-app${railClassSuffix.value}" data-ae-rail-key="showcase-native" style="height:360px">
  <hr class="ae-spectrum-rule">
  <aside class="ae-app__sidebar" id="sc-shell-side-native">
    <nav class="ae-sidebar" aria-label="AppShell sidebar (Native)">
      <div class="ae-sidebar__body">
        <ul class="ae-sidebar__list">
          <li><a class="ae-sidebar__link" href="#overview" aria-current="page"><i class="ae-i ae-i-layout-dashboard ae-sidebar__icon" aria-hidden="true"></i><span class="ae-sidebar__label">Overview</span></a></li>
          <li><a class="ae-sidebar__link" href="#nodes"><i class="ae-i ae-i-server ae-sidebar__icon" aria-hidden="true"></i><span class="ae-sidebar__label">Cache nodes</span></a></li>
          <li><a class="ae-sidebar__link" href="#logs"><i class="ae-i ae-i-terminal-2 ae-sidebar__icon" aria-hidden="true"></i><span class="ae-sidebar__label">Logs</span></a></li>
        </ul>
      </div>
      <div class="ae-sidebar__tools">
        <button class="ae-sidebar__link ae-sidebar__collapse" type="button" data-ae-rail-toggle>
          <i class="ae-i ae-i-layout-sidebar-left-collapse ae-sidebar__icon" aria-hidden="true"></i>
          <span class="ae-sidebar__label">Collapse sidebar</span>
          <kbd class="ae-menu__shortcut" aria-hidden="true">[</kbd>
        </button>
      </div>
    </nav>
  </aside>
  <header class="ae-app__header">
    <button class="ae-btn ae-btn--icon ae-btn--quiet ae-app__toggle" type="button" data-ae-toggle="sc-shell-side-native" aria-controls="sc-shell-side-native" aria-expanded="false" aria-label="Navigation"><i class="ae-i ae-i-menu-2" aria-hidden="true"></i></button>
    <p class="ae-app__title">Severn LAN 12</p>
  </header>
  <div class="ae-app__main">
    <div class="ae-page">
      <p class="ae-muted" style="margin:0">Toggle the rail with the sidebar button or the [ shortcut. Hover or tab into the rail to peek.</p>
    </div>
  </div>
</div>`,
);

const shellVueCode = computed(
  () => `<AeAppShell
  rail-key="lancache"
  rail-mode="${railMode.value}"
  :no-peek="${noPeek.value}"
  title="Severn LAN 12"
>
  <template #sidebar>
    <AeSidebar :items="navItems" collapsible />
  </template>
  <div class="ae-page">Dashboard content</div>
</AeAppShell>`,
);

const skipNativeHtml = `<div style="position:relative;overflow:hidden;min-height:84px">
  <a class="ae-skip-link" href="#main">Skip to content</a>
  <p class="ae-muted" style="margin:0">Focus the link with Tab to reveal it at the top left.</p>
</div>`;

const skipVueCode = `<AeSkipLink href="#main" label="Skip to content" />`;

const apiProps: ApiPropRow[] = [
  {
    name: "variant (AeAppShell)",
    type: '"sidebar" | "navbar" | "frame"',
    default: '"sidebar"',
    description: "App frame layout mode.",
  },
  {
    name: "railMode (AeAppShell)",
    type: '"toggle" | "always" | "auto"',
    default: '"toggle"',
    description: "Rail collapse behaviour on screens >= 861px (auto collapses at 861 to 1279px).",
  },
  {
    name: "railKey (AeAppShell)",
    type: "string",
    default: "undefined",
    description: "Persists rail state under localStorage key ae-rail:<key>.",
  },
  {
    name: "noPeek (AeAppShell)",
    type: "boolean",
    default: "false",
    description: "Disables hover/focus rail peek and adds tooltips to rail controls.",
  },
  {
    name: "items / sections",
    type: "AeNavItem[] / AeSidebarSection[]",
    default: "[]",
    description: "Links using useLinkComponent() (plugin override -> RouterLink -> <a>).",
  },
  {
    name: "ink (AeNavbar / AeSidebar)",
    type: "boolean",
    default: "false",
    description: "Always-dark ink surface with re-declared dark tokens.",
  },
  {
    name: "sticky (AeNavbar)",
    type: "boolean",
    default: "false",
    description: "Sticks the navbar to the top of the scroll container.",
  },
  {
    name: "rail / collapsible (AeSidebar)",
    type: "boolean",
    default: "false",
    description: "Standalone 72px rail mode or collapsible rail button row.",
  },
  {
    name: "product / context / logo / actionLabel (AeSidebarSwitcher)",
    type: "string",
    default: "-",
    description:
      "The button that opens a sidebar's account or product menu; bind AeMenu's trigger attrs to it.",
  },
];

const apiEvents: ApiEventRow[] = [
  {
    name: "update:railCollapsed",
    payload: "boolean",
    description: "Emitted by AeAppShell when rail collapse toggles.",
  },
  {
    name: "update:drawerOpen",
    payload: "boolean",
    description: "Emitted by AeAppShell when the narrow-viewport drawer opens or closes.",
  },
  {
    name: "update:open",
    payload: "boolean",
    description: "Emitted by AeNavbar when the narrow menu panel toggles.",
  },
  {
    name: "toggle-rail",
    payload: "[]",
    description: "Emitted by AeSidebar when the collapse button is activated.",
  },
];

const apiSlots: ApiSlotRow[] = [
  {
    name: "strip / sidebar / header / navbar / footer",
    description: "AeAppShell chrome slots around the main content slot.",
  },
  { name: "brand / links / crumbs / search / actions", description: "AeNavbar composition slots." },
  { name: "top / body / tools / footer", description: "AeSidebar structural slots." },
  { name: "end", description: "AeSubnav trailing action slot (hidden below 600px)." },
];

const apiAttributes: ApiAttributeRow[] = [
  {
    attribute: "data-ae-rail-key",
    values: "string",
    description: "Stores user rail toggle preference under localStorage ae-rail:<key>.",
  },
  {
    attribute: "data-ae-rail-toggle",
    values: "boolean",
    description: "Toggles rail collapse on click and via the [ keyboard shortcut.",
  },
  {
    attribute: "data-ae-toggle",
    values: "element-id",
    description:
      "Toggles [data-open] on the referenced ID (mobile drawer or navbar panel) and closes on Escape. An open mobile drawer takes focus and makes .ae-app__main inert.",
  },
  {
    attribute: 'aria-current="page"',
    values: "page",
    description: "Marks current destination with the 2px cyan edge or underline.",
  },
];

const apiClasses: ApiClassRow[] = [
  {
    className: ".ae-app / --frame / --navbar / --rail / --rail-auto / --rail-nopeek",
    description: "Application shell layout and collapsible rail modifiers.",
  },
  {
    className: ".ae-navbar / --ink / --sticky",
    description: "Top navigation bar with container-query responsive collapse.",
  },
  {
    className: ".ae-subnav",
    description: "Secondary horizontal navigation row under a navbar.",
  },
  {
    className: ".ae-sidebar / --ink / --rail",
    description: "Vertical navigation panel with 2px cyan current item indicator.",
  },
  {
    className: ".ae-skip-link",
    description: "Visually hidden skip link that drops in on keyboard focus.",
  },
];
</script>

<template>
  <ComponentDocFrame
    title="App shell, navbar, sidebar, and skip link"
    description="Application chrome and primary navigation with 2px cyan current-item edges, collapsible 72px rail with ae-rail:<key> persistence, and automatic RouterLink resolution."
    package-path="@applied-entropy/styles · @applied-entropy/web · @applied-entropy/vue"
    :props-api="apiProps"
    :events-api="apiEvents"
    :slots-api="apiSlots"
    :attributes-api="apiAttributes"
    :classes-api="apiClasses"
  >
    <DemoStage
      title="Navbar and subnav"
      description="Light or ink top bar with a 3px spectrum rule, 2px cyan current underline, and a secondary subnav row."
      :native-html="navbarNativeHtml"
      :vue-code="navbarVueCode"
      stacked
      surface="sunken"
    >
      <template #controls>
        <AeButtonGroup label="Surface tone">
          <AeButton variant="ghost" size="sm" :pressed="!inkTone" @click="inkTone = false"
            >Light</AeButton
          >
          <AeButton variant="ghost" size="sm" :pressed="inkTone" @click="inkTone = true"
            >Ink</AeButton
          >
        </AeButtonGroup>
      </template>
      <template #vue>
        <AeNavbar
          brand-label="lancache"
          brand-href="#home"
          brand-mark
          spectrum
          :ink="inkTone"
          label="Navbar links (Vue)"
          :items="navItems"
        />
        <AeSubnav :items="subnavItems" label="Secondary links (Vue)">
          <template #end>
            <AeButton variant="ghost" size="sm">Purge cache</AeButton>
          </template>
        </AeSubnav>
      </template>
    </DemoStage>

    <DemoStage
      title="Sidebar and standalone rail"
      description="Collapsible section groups, 2px cyan left edge on the current item, accent count badges, and the 72px icon rail."
      :native-html="sidebarNativeHtml"
      :vue-code="sidebarVueCode"
      surface="sunken"
    >
      <template #vue>
        <div style="display: flex; gap: 16px; height: 360px">
          <AeSidebar :sections="sidebarSections" :ink="inkTone" label="Sidebar full (Vue)" />
          <AeSidebar
            :items="sidebarSections.flatMap((s) => s.items).slice(0, 3)"
            rail
            label="Sidebar rail (Vue)"
          />
        </div>
      </template>
    </DemoStage>

    <DemoStage
      title="App shell with collapsible rail"
      description="Folds to the 72px rail via toggle button, [ shortcut, or auto mode (861 to 1279px viewport), with hover/focus peek and Esc close."
      :native-html="shellNativeHtml"
      :vue-code="shellVueCode"
      stacked
      surface="sunken"
    >
      <template #controls>
        <AeButtonGroup label="Rail behaviour">
          <AeButton
            variant="ghost"
            size="sm"
            :pressed="railMode === 'toggle'"
            @click="railMode = 'toggle'"
            >User toggle</AeButton
          >
          <AeButton
            variant="ghost"
            size="sm"
            :pressed="railMode === 'always'"
            @click="railMode = 'always'"
            >Always rail</AeButton
          >
          <AeButton
            variant="ghost"
            size="sm"
            :pressed="railMode === 'auto'"
            @click="railMode = 'auto'"
            >Auto rail</AeButton
          >
        </AeButtonGroup>
        <AeButton variant="ghost" size="sm" :pressed="noPeek" @click="noPeek = !noPeek"
          >No peek</AeButton
        >
      </template>
      <template #vue>
        <AeAppShell
          rail-key="showcase-vue"
          :rail-mode="railMode"
          :no-peek="noPeek"
          main-as="div"
          title="Severn LAN 12"
          style="height: 360px"
        >
          <template #sidebar>
            <AeSidebar collapsible label="AppShell sidebar (Vue)" :items="navItems.slice(0, 3)" />
          </template>
          <div class="ae-page">
            <p class="ae-muted" style="margin: 0">
              Toggle the rail with the sidebar button or the [ shortcut. Hover or tab into the rail
              to peek.
            </p>
          </div>
        </AeAppShell>
      </template>
    </DemoStage>

    <DemoStage
      title="Skip link"
      description="First focusable link on a page; remains hidden until keyboard focus."
      :native-html="skipNativeHtml"
      :vue-code="skipVueCode"
    >
      <template #vue>
        <div style="position: relative; overflow: hidden; min-height: 84px">
          <AeSkipLink href="#main" label="Skip to content" />
          <p class="ae-muted" style="margin: 0">
            Focus the link with Tab to reveal it at the top left.
          </p>
        </div>
      </template>
    </DemoStage>
  </ComponentDocFrame>
</template>
