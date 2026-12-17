<script setup lang="ts">
import type { AeCommandGroup, AeStatusState } from "@applied-entropy/core";
import {
  AeAlert,
  AeButton,
  AeCard,
  AeField,
  AeInput,
  AeMenu,
  AeModal,
  AeSelect,
  AeStat,
  AeStats,
  AeStatus,
  AeTable,
  AeTimeline,
  AeTimelineItem,
  useToast,
  type AeMenuEntry,
  type AeTableColumn,
} from "@applied-entropy/vue";
import { AeChartLegend } from "@applied-entropy/vue/charts";
import { computed, ref } from "vue";
import AppExampleShell from "./_shared/AppExampleShell.vue";
import { createLancacheSidebarSections } from "./_shared/demoData.js";

const emit = defineEmits<{
  navigate: [path: string];
}>();

const { toast } = useToast();

interface CacheNodeRow {
  id: string;
  name: string;
  status: AeStatusState;
  statusLabel: string;
  disk: number;
  hitRate: number;
  servedGb: number;
  [key: string]: unknown;
}

const nodes = ref<CacheNodeRow[]>([
  {
    id: "n1",
    name: "lan-cache-01",
    status: "online",
    statusLabel: "Online",
    disk: 48,
    hitRate: 93,
    servedGb: 640,
  },
  {
    id: "n3",
    name: "lan-cache-03",
    status: "online",
    statusLabel: "Online",
    disk: 61,
    hitRate: 89,
    servedGb: 390,
  },
  {
    id: "n2",
    name: "lan-cache-02",
    status: "degraded",
    statusLabel: "Degraded",
    disk: 94,
    hitRate: 64,
    servedGb: 210,
  },
  {
    id: "n4",
    name: "lan-cache-04",
    status: "unknown",
    statusLabel: "Offline",
    disk: 12,
    hitRate: -1,
    servedGb: 0,
  },
]);

const nodeColumns: readonly AeTableColumn<CacheNodeRow>[] = [
  { key: "name", label: "Node", sortable: true, rowHeader: true },
  { key: "statusLabel", label: "Status" },
  { key: "disk", label: "Disk", numeric: true, sortable: true, hideNarrow: true },
  { key: "hitRate", label: "Hit rate", numeric: true, sortable: true },
  { key: "servedGb", label: "Served", numeric: true, sortable: true, hideNarrow: true },
];

const sortColumn = ref("name");
const sortDirection = ref<"ascending" | "descending" | "none">("ascending");

const addModalOpen = ref(false);
const newNodeName = ref("");
const newNodeIp = ref("");
const newNodeVolume = ref("/srv/lancache/data (2 TB NVMe)");

const sidebarSections = computed(() => createLancacheSidebarSections("overview"));

const breadcrumbs = [
  { label: "Events", href: "#/examples/dashboard" },
  { label: "Severn LAN 12", href: "#/examples/dashboard" },
  { label: "Overview", current: true },
];

const trafficMix = [
  { name: "lan-cache-01", total: "640 GB", steam: 330, epic: 150, bnet: 90, riot: 70 },
  { name: "lan-cache-03", total: "390 GB", steam: 190, epic: 110, bnet: 50, riot: 40 },
  { name: "lan-cache-02", total: "210 GB", steam: 110, epic: 40, bnet: 35, riot: 25 },
] as const;

const legendItems = [
  { name: "Steam", seriesIndex: 1 },
  { name: "Epic", seriesIndex: 2 },
  { name: "Battle.net", seriesIndex: 3 },
  { name: "Riot", seriesIndex: 4 },
] as const;

const commandGroups: readonly AeCommandGroup[] = [
  {
    id: "jump",
    label: "Jump to",
    items: [
      { id: "overview", label: "Overview", icon: "layout-dashboard", detail: "Severn LAN 12" },
      { id: "nodes", label: "Cache nodes", icon: "server", shortcut: "G N" },
      { id: "settings", label: "Settings", icon: "settings", shortcut: "G S" },
      { id: "search", label: "Search everything", icon: "search" },
    ],
  },
  {
    id: "run",
    label: "Run",
    items: [
      { id: "add-node", label: "Add cache node", icon: "plus" },
      { id: "warm-cache", label: "Warm the Steam cache", icon: "cloud-download" },
      { id: "export", label: "Export event report", icon: "download" },
    ],
  },
  {
    id: "prefs",
    label: "Preferences",
    items: [{ id: "theme", label: "Switch theme", icon: "moon" }],
  },
];

function nodeMenuItems(): AeMenuEntry[] {
  return [
    { type: "item", id: "logs", label: "View logs", icon: "terminal-2" },
    { type: "item", id: "restart", label: "Restart", icon: "refresh" },
    { type: "item", id: "drain", label: "Drain clients", icon: "arrow-forward-up" },
    { type: "divider" },
    { type: "item", id: "remove", label: "Remove", icon: "trash", danger: true },
  ];
}

function handleNodeAction(row: CacheNodeRow, actionId: string): void {
  if (actionId === "logs") {
    toast({ title: "Opening logs", message: `Tailing ${row.name} access.log.`, tone: "info" });
  } else if (actionId === "restart") {
    toast({
      title: `Restarting ${row.name}`,
      message: "Clients stay on the other nodes meanwhile.",
      tone: "info",
    });
  } else if (actionId === "drain") {
    toast({
      title: `Draining ${row.name}`,
      message: "Clients move to the other nodes over the next minute.",
      tone: "warning",
    });
  } else if (actionId === "remove") {
    nodes.value = nodes.value.filter((item) => item.id !== row.id);
    toast({ title: `${row.name} removed`, message: "Add it again with Add node.", tone: "info" });
  }
}

function handleAddNode(): void {
  const trimmed = newNodeName.value.trim();
  if (!trimmed) {
    return;
  }
  nodes.value = [
    {
      id: `n-${Date.now()}`,
      name: trimmed,
      status: "maintenance",
      statusLabel: "Warming",
      disk: 0,
      hitRate: -1,
      servedGb: 0,
    },
    ...nodes.value,
  ];
  addModalOpen.value = false;
  toast({
    title: `${trimmed} added`,
    message: "It starts serving within a minute.",
    tone: "success",
  });
  newNodeName.value = "";
  newNodeIp.value = "";
}

function handleCommand(id: string): void {
  if (id === "settings") {
    emit("navigate", "/examples/settings");
  } else if (id === "search") {
    emit("navigate", "/examples/search");
  } else if (id === "add-node") {
    addModalOpen.value = true;
  } else if (id === "warm-cache") {
    toast({
      title: "Warming the Steam cache",
      message: "Queued the top 50 games.",
      tone: "success",
    });
  } else if (id === "export") {
    toast({
      title: "Export started",
      message: "The CSV lands in your downloads in a few seconds.",
      tone: "success",
    });
  }
}
</script>

<template>
  <AppExampleShell
    variant="frame"
    rail-mode="auto"
    rail-key="lancache"
    sidebar-ink
    brand-name="lancache"
    brand-context="Severn LAN 12"
    :sidebar-sections="sidebarSections"
    :breadcrumbs="breadcrumbs"
    show-search
    search-opens-command
    show-notifications
    show-header-user-menu
    show-command-palette
    :command-groups="commandGroups"
    @navigate="(path) => emit('navigate', path)"
    @command="handleCommand"
  >
    <div class="ae-page">
      <header class="ae-page-header">
        <div class="ae-page-header__main">
          <div class="ae-page-header__heading">
            <h1 class="ae-page-header__title">Severn LAN 12</h1>
            <div class="ae-page-header__meta">
              <AeStatus status="online" label="Live" />
              <span>Fri 11 to Sun 13 December, updated 2 minutes ago</span>
            </div>
          </div>
          <div class="ae-page-header__actions">
            <AeButton
              variant="ghost"
              icon="download"
              @click="
                toast({
                  title: 'Export started',
                  message: 'The CSV lands in your downloads in a few seconds.',
                  tone: 'success',
                })
              "
            >
              Export
            </AeButton>
            <AeButton variant="primary" icon="plus" data-open-add-node @click="addModalOpen = true">
              Add node
            </AeButton>
          </div>
        </div>
      </header>

      <AeStats style="margin-block: var(--ae-space-5)">
        <AeStat
          label="Cache hit rate"
          value="87"
          unit="%"
          delta="2.1 pts"
          trend-direction="up"
          trend-tone="good"
          trend-context="vs Friday"
        />
        <AeStat label="Served today" value="1.24" unit="TB" />
        <AeStat label="Clients" value="412" />
        <AeStat label="Disk used" value="8.0" unit="of 16 TB" />
      </AeStats>

      <div class="ae-grid--split">
        <div style="display: grid; gap: var(--ae-space-4); min-width: 0; align-content: start">
          <AeCard
            title="Cache nodes"
            heading-tag="h2"
            flush
            more-label="All nodes"
            more-href="#/examples/logs"
          >
            <AeTable
              v-model:sort-column="sortColumn"
              v-model:sort-direction="sortDirection"
              :columns="nodeColumns"
              :rows="nodes"
              :row-key="(row) => row.id"
              caption="Cache nodes"
              links
              flush
              :row-href="(row) => `#${row.name}`"
            >
              <template #cell-statusLabel="{ row }">
                <AeStatus :status="row.status" :label="row.statusLabel" />
              </template>
              <template #cell-disk="{ row }"> {{ row.disk }}% </template>
              <template #cell-hitRate="{ row }">
                {{ row.hitRate < 0 ? "n/a" : `${row.hitRate}%` }}
              </template>
              <template #cell-servedGb="{ row }"> {{ row.servedGb }} GB </template>
              <template #actions="{ row }">
                <AeMenu
                  :items="nodeMenuItems()"
                  :label="row.name"
                  end
                  @select="(actionId) => handleNodeAction(row, actionId)"
                >
                  <template #trigger="{ attrs }">
                    <AeButton
                      variant="quiet"
                      size="sm"
                      icon-only
                      icon="dots"
                      v-bind="attrs"
                      :aria-label="`Actions for ${row.name}`"
                    />
                  </template>
                </AeMenu>
              </template>
            </AeTable>
          </AeCard>

          <AeCard title="Recent activity" heading-tag="h2" footer-href="#/examples/logs">
            <AeTimeline label="Recent activity">
              <AeTimelineItem
                title="lan-cache-02 passed 90% disk"
                time="14:32"
                datetime="2026-12-13T14:32"
                description="Eviction starts at 95%."
                icon="alert-triangle"
                tone="warning"
              />
              <AeTimelineItem
                title="Helldivers 2 cached"
                time="13:05"
                datetime="2026-12-13T13:05"
                description="38 GB, first pulled by steam-deck-14."
                icon="cloud-download"
                tone="accent"
              />
              <AeTimelineItem
                title="lan-cache-04 went offline"
                time="11:48"
                datetime="2026-12-13T11:48"
                description="No heartbeat for 5 minutes. Clients moved to the other nodes."
                icon="alert-circle"
                tone="danger"
              />
              <AeTimelineItem
                title="Cache size raised to 8 TB"
                time="Fri 22:10"
                datetime="2026-12-11T22:10"
                icon="settings"
              />
            </AeTimeline>
            <template #footer> View all activity </template>
          </AeCard>
        </div>

        <div style="display: grid; gap: var(--ae-space-4); min-width: 0; align-content: start">
          <AeAlert tone="warning" compact>
            <strong>lan-cache-02</strong> is degraded, disk 94% full.
            <template #action>
              <a
                class="ae-alert__link"
                href="#"
                @click.prevent="
                  toast({
                    title: 'Draining lan-cache-02',
                    message: 'Clients move to the other nodes over the next minute.',
                    tone: 'warning',
                  })
                "
              >
                Drain clients
              </a>
            </template>
          </AeAlert>

          <AeCard title="Traffic mix" heading-tag="h2">
            <div class="ae-stack">
              <ul class="ae-stackbars">
                <li v-for="bar in trafficMix" :key="bar.name">
                  <span>{{ bar.name }}</span>
                  <span
                    class="ae-stackbar"
                    role="img"
                    :aria-label="`${bar.name}: Steam ${bar.steam} GB, Epic ${bar.epic} GB, Battle.net ${bar.bnet} GB, Riot ${bar.riot} GB`"
                  >
                    <span data-s="1" :style="{ '--ae-stackbar-w': bar.steam }" />
                    <span data-s="2" :style="{ '--ae-stackbar-w': bar.epic }" />
                    <span data-s="3" :style="{ '--ae-stackbar-w': bar.bnet }" />
                    <span data-s="4" :style="{ '--ae-stackbar-w': bar.riot }" />
                  </span>
                  <span class="ae-stackbars__value">{{ bar.total }}</span>
                </li>
              </ul>
              <AeChartLegend :items="legendItems" label="Services" />
            </div>
          </AeCard>
        </div>
      </div>
    </div>

    <AeModal
      v-model:open="addModalOpen"
      title="Add cache node"
      description="It joins Severn LAN 12 and starts serving within a minute."
    >
      <form id="add-node-form" class="ae-stack" @submit.prevent="handleAddNode">
        <AeField label="Node name" required>
          <AeInput v-model="newNodeName" placeholder="lan-cache-05" autocomplete="off" required />
        </AeField>
        <AeField
          label="IP address"
          hint="Clients are pointed at this address by lancache-dns."
          required
        >
          <AeInput
            v-model="newNodeIp"
            mono
            inputmode="decimal"
            placeholder="10.20.0.15"
            autocomplete="off"
            required
          />
        </AeField>
        <AeField label="Cache volume">
          <AeSelect
            v-model="newNodeVolume"
            :options="[
              { value: '/srv/lancache/data (2 TB NVMe)', label: '/srv/lancache/data (2 TB NVMe)' },
              { value: '/mnt/steam (8 TB HDD)', label: '/mnt/steam (8 TB HDD)' },
            ]"
          />
        </AeField>
      </form>
      <template #footer>
        <AeButton variant="ghost" @click="addModalOpen = false">Cancel</AeButton>
        <AeButton variant="primary" type="submit" form="add-node-form">Add node</AeButton>
      </template>
    </AeModal>
  </AppExampleShell>
</template>
