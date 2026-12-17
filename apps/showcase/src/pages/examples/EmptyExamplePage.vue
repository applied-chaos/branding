<script setup lang="ts">
import {
  AeBadge,
  AeButton,
  AeCard,
  AeEmpty,
  AeStat,
  AeStats,
  AeTable,
  useToast,
  type AeSidebarSection,
  type AeTableColumn,
} from "@applied-entropy/vue";
import { brandAssets } from "../../lib/brandAssets.js";
import AppExampleShell from "./_shared/AppExampleShell.vue";

const emit = defineEmits<{
  navigate: [path: string];
}>();

const { toast } = useToast();

const sidebarSections: AeSidebarSection[] = [
  {
    heading: "Cache",
    items: [
      { label: "Overview", icon: "layout-dashboard", href: "#/examples/empty", current: true },
      { label: "Cache nodes", icon: "server", href: "#/examples/dashboard" },
      { label: "Games", icon: "cloud-download", href: "#/examples/dashboard" },
      { label: "Clients", icon: "users", href: "#/examples/search" },
    ],
  },
  {
    heading: "System",
    items: [
      { label: "Logs", icon: "terminal-2", href: "#/examples/logs" },
      { label: "Settings", icon: "settings", href: "#/examples/settings" },
    ],
  },
];

const breadcrumbs = [
  { label: "Events", href: "#/examples/dashboard" },
  { label: "Severn LAN 13", current: true },
];

const emptyNodeColumns: readonly AeTableColumn[] = [
  { key: "node", label: "Node" },
  { key: "location", label: "Location" },
  { key: "status", label: "Status" },
  { key: "hitRate", label: "Hit rate", numeric: true },
];
</script>

<template>
  <AppExampleShell
    variant="frame"
    rail-mode="auto"
    rail-key="lancache"
    sidebar-ink
    header-ink
    brand-name="lancache"
    :sidebar-sections="sidebarSections"
    :breadcrumbs="breadcrumbs"
    show-header-theme-toggle
    show-header-user-menu
    @navigate="(path) => emit('navigate', path)"
  >
    <div class="ae-stack ae-page">
      <header class="ae-page-header">
        <div class="ae-page-header__main">
          <div class="ae-page-header__heading">
            <h1 class="ae-page-header__title">Severn LAN 13</h1>
            <p class="ae-page-header__desc">
              A new event with nothing cached yet. Add a node and point your DNS at it, and this
              page fills in by itself.
            </p>
            <div class="ae-page-header__meta">
              <AeBadge>Not started</AeBadge>
              <span>Fri 10 to Sun 12 December 2027</span>
            </div>
          </div>
          <div class="ae-page-header__actions">
            <AeButton
              variant="ghost"
              icon="book"
              href="#/components"
              @click.prevent="emit('navigate', '/components')"
            >
              Read the setup guide
            </AeButton>
          </div>
        </div>
      </header>

      <AeStats>
        <AeStat label="Cache hit rate" value="–" trend-context="Shown after the first download" />
        <AeStat label="Served today" value="–" trend-context="Counts every byte sent to a client" />
        <AeStat label="Clients" value="–" trend-context="Appear when they use the cache DNS" />
        <AeStat label="Disk used" value="–" trend-context="Fills as games are stored once" />
      </AeStats>

      <AeCard
        title="Cache nodes"
        subtitle="The servers that store and serve game downloads."
        heading-tag="h2"
        flush
      >
        <AeTable :columns="emptyNodeColumns" :rows="[]" caption="Cache nodes, none yet" flush>
          <template #empty>
            <AeEmpty
              variant="sm"
              title="No cache nodes yet"
              description="A node is any machine with a fast disk on the event network. Add one and the setup wizard gives you a single Docker command to run on it."
            >
              <template #illustration>
                <img class="ae-logo--light" :src="brandAssets.mark" alt="" width="50" height="60" />
                <img
                  class="ae-logo--dark"
                  :src="brandAssets.markReversed"
                  alt=""
                  width="50"
                  height="60"
                />
              </template>
              <template #actions>
                <AeButton
                  variant="primary"
                  icon="plus"
                  href="#/examples/onboarding"
                  @click.prevent="emit('navigate', '/examples/onboarding')"
                >
                  Add your first node
                </AeButton>
              </template>
            </AeEmpty>
          </template>
        </AeTable>
      </AeCard>

      <AeCard
        title="Logs"
        subtitle="Every request the cache answers, newest first."
        heading-tag="h2"
      >
        <AeEmpty
          variant="sm"
          icon="terminal-2"
          title="Nothing logged yet"
          description="Lines appear here once a client downloads a game through a node. To test, point a laptop at the node's DNS address and start any Steam download."
        >
          <template #actions>
            <AeButton
              variant="ghost"
              icon="copy"
              @click="
                toast({
                  title: 'Test command copied',
                  message: 'nslookup lancache.steamcontent.com 10.20.0.2',
                  tone: 'success',
                })
              "
            >
              Copy test command
            </AeButton>
          </template>
        </AeEmpty>
      </AeCard>
    </div>
  </AppExampleShell>
</template>
