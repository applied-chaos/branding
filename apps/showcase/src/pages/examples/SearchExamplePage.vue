<script setup lang="ts">
import type { AeIconName, AeStatusState } from "@applied-entropy/core";
import {
  AeButton,
  AeCard,
  AeEmpty,
  AeList,
  AeListItem,
  AeSearch,
  AeSegmented,
  AeStatus,
} from "@applied-entropy/vue";
import { computed, ref } from "vue";
import AppExampleShell from "./_shared/AppExampleShell.vue";
import { createLancacheSidebarSections } from "./_shared/demoData.js";

const emit = defineEmits<{
  navigate: [path: string];
}>();

interface SearchResultItem {
  id: string;
  icon: AeIconName;
  title: string;
  codeTitle?: boolean;
  meta: string;
  href: string;
  status?: { state: AeStatusState; label: string };
  time?: string;
}

interface SearchGroup {
  id: "nodes" | "clients" | "logs" | "docs";
  title: string;
  actionLabel: string;
  actionHref: string;
  items: readonly SearchResultItem[];
}

const groups: readonly SearchGroup[] = [
  {
    id: "nodes",
    title: "Nodes",
    actionLabel: "All nodes",
    actionHref: "#/examples/dashboard",
    items: [
      {
        id: "n1",
        icon: "server",
        title: "lan-cache-01",
        meta: "Steam, Epic, Riot. 640 GB served today.",
        href: "#/examples/dashboard",
        status: { state: "online", label: "Online" },
      },
      {
        id: "n2",
        icon: "server",
        title: "prefill-01",
        meta: "Steam prefill worker. Last heartbeat 41 minutes ago.",
        href: "#/examples/dashboard",
        status: { state: "down", label: "Down" },
      },
    ],
  },
  {
    id: "clients",
    title: "Clients",
    actionLabel: "All clients",
    actionHref: "#/examples/dashboard",
    items: [
      {
        id: "c1",
        icon: "device-desktop",
        title: "steam-deck-14",
        meta: "10.20.3.41. 940 Mbit/s, mostly Helldivers 2.",
        href: "#",
        time: "2 min ago",
      },
      {
        id: "c2",
        icon: "device-desktop",
        title: "steam-deck-07",
        meta: "10.20.3.34. Idle since 14:02.",
        href: "#",
        time: "34 min ago",
      },
      {
        id: "c3",
        icon: "device-desktop",
        title: "steamos-lounge-02",
        meta: "10.20.5.12. Downloading Deadlock, 12 GB left.",
        href: "#",
        time: "now",
      },
    ],
  },
  {
    id: "logs",
    title: "Logs",
    actionLabel: "Open logs",
    actionHref: "#/examples/logs",
    items: [
      {
        id: "l1",
        icon: "terminal-2",
        title: "14:31:07 lan-cache-01 HIT steam /depot/1086940/chunk/9f2c",
        codeTitle: true,
        meta: "access.log",
        href: "#/examples/logs",
      },
      {
        id: "l2",
        icon: "terminal-2",
        title: "14:29:44 lan-cache-02 MISS steam /depot/570/chunk/04ab",
        codeTitle: true,
        meta: "access.log",
        href: "#/examples/logs",
      },
      {
        id: "l3",
        icon: "terminal-2",
        title: "13:58:12 lan-cache-02 WARN steam eviction queue at 94% of cache",
        codeTitle: true,
        meta: "error.log",
        href: "#/examples/logs",
      },
    ],
  },
  {
    id: "docs",
    title: "Docs",
    actionLabel: "Search docs",
    actionHref: "#/components",
    items: [
      {
        id: "d1",
        icon: "book",
        title: "Warming the Steam cache",
        meta: "Queue the top 50 games before doors open.",
        href: "#/components",
      },
      {
        id: "d2",
        icon: "book",
        title: "Steam depot slice size",
        meta: "Why 1 MB slices suit a 10G east hall.",
        href: "#/components",
      },
      {
        id: "d3",
        icon: "book",
        title: "Why is my first Steam download slow?",
        meta: "The first client pulls from upstream at the venue's uplink speed.",
        href: "#/components",
      },
    ],
  },
];

const query = ref("steam");
const filterType = ref("all");
const previewEmpty = ref(false);

function toggleEmptyPreview(): void {
  previewEmpty.value = !previewEmpty.value;
  query.value = previewEmpty.value ? "xylophone" : "steam";
}

function handleQueryInput(): void {
  if (previewEmpty.value && query.value !== "xylophone") {
    previewEmpty.value = false;
  }
}

const filteredGroups = computed(() => {
  const term = query.value.trim().toLowerCase();
  return groups
    .filter((group) => filterType.value === "all" || group.id === filterType.value)
    .map((group) => ({
      ...group,
      items: group.items.filter((item) =>
        `${item.title} ${item.meta}`.toLowerCase().includes(term),
      ),
    }))
    .filter((group) => group.items.length > 0);
});

const sidebarSections = computed(() => createLancacheSidebarSections("search"));
const breadcrumbs = [
  { label: "Events", href: "#/examples/dashboard" },
  { label: "Severn LAN 12", href: "#/examples/dashboard" },
  { label: "Search", current: true },
];
</script>

<template>
  <AppExampleShell
    variant="sidebar"
    rail-mode="auto"
    rail-key="lancache"
    brand-name="lancache"
    brand-context="Severn LAN 12"
    :sidebar-sections="sidebarSections"
    sidebar-footer-user
    :breadcrumbs="breadcrumbs"
    show-notifications
    :show-header-user-menu="false"
    @navigate="(path) => emit('navigate', path)"
  >
    <div class="ae-container" style="padding-inline: 0; max-width: 880px">
      <header class="ae-page-header">
        <div class="ae-page-header__main">
          <div class="ae-page-header__heading">
            <h1 class="ae-page-header__title">Search</h1>
          </div>
        </div>
      </header>

      <form role="search" @submit.prevent>
        <label class="ae-visually-hidden" for="ex-search-q">
          Search nodes, clients, logs and docs
        </label>
        <AeSearch
          id="ex-search-q"
          v-model="query"
          size="lg"
          placeholder="Search nodes, clients, logs and docs"
          autocomplete="off"
          @input="handleQueryInput"
        />

        <div class="sc-ex-search-controls">
          <AeSegmented
            v-model="filterType"
            label="Filter by type"
            :options="[
              { value: 'all', label: 'All' },
              { value: 'nodes', label: 'Nodes' },
              { value: 'clients', label: 'Clients' },
              { value: 'logs', label: 'Logs' },
              { value: 'docs', label: 'Docs' },
            ]"
          />
          <AeButton
            variant="quiet"
            size="sm"
            data-preview-empty
            :aria-pressed="previewEmpty ? 'true' : 'false'"
            @click="toggleEmptyPreview"
          >
            {{ previewEmpty ? "Show results again" : "Preview the empty state" }}
          </AeButton>
        </div>
      </form>

      <div v-if="filteredGroups.length > 0" class="sc-ex-search-results" aria-live="polite">
        <AeCard
          v-for="group in filteredGroups"
          :key="group.id"
          :title="group.title"
          heading-tag="h2"
          flush
        >
          <template #actions>
            <AeButton
              variant="quiet"
              size="sm"
              :href="group.actionHref"
              @click.prevent="emit('navigate', group.actionHref.replace(/^#/, ''))"
            >
              {{ group.actionLabel }}
            </AeButton>
          </template>

          <AeList flush>
            <AeListItem
              v-for="item in group.items"
              :key="item.id"
              tall
              :icon="item.icon"
              :meta="item.meta"
              :href="item.href"
              @click.prevent="
                item.href.startsWith('#/') ? emit('navigate', item.href.slice(1)) : undefined
              "
            >
              <template #title>
                <code v-if="item.codeTitle" class="sc-ex-search-code">{{ item.title }}</code>
                <template v-else>{{ item.title }}</template>
              </template>
              <template v-if="item.status || item.time" #trail>
                <AeStatus
                  v-if="item.status"
                  :status="item.status.state"
                  :label="item.status.label"
                />
                <span v-else class="ae-muted">{{ item.time }}</span>
              </template>
            </AeListItem>
          </AeList>
        </AeCard>
      </div>

      <AeEmpty
        v-else
        variant="boxed"
        icon="search"
        :title="`No results for “${query.trim()}”`"
        description="Check the spelling, or try a node name, a client hostname or a log term."
      >
        <template #actions>
          <AeButton
            variant="ghost"
            @click="
              query = '';
              previewEmpty = false;
            "
          >
            Clear search
          </AeButton>
        </template>
      </AeEmpty>
    </div>
  </AppExampleShell>
</template>
