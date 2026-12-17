<script setup lang="ts">
import {
  AeBreadcrumb,
  AeButton,
  AeSelect,
  AeTabs,
  useToast,
  type AeNavItem,
} from "@applied-entropy/vue";
import {
  AeAuditLog,
  AeLogViewer,
  type AeAuditEntry,
  type AeLogEntry,
} from "@applied-entropy/vue/logs";
import { onBeforeUnmount, onMounted, ref } from "vue";
import AppExampleShell from "./_shared/AppExampleShell.vue";

const emit = defineEmits<{
  navigate: [path: string];
}>();

const { toast } = useToast();

const selectedNode = ref("lan-cache-02");
const activeTab = ref("live");

const navbarItems: AeNavItem[] = [
  { label: "Overview", icon: "layout-dashboard", href: "#/examples/dashboard" },
  { label: "Nodes", icon: "server", href: "#/examples/dashboard" },
  { label: "Logs", icon: "terminal-2", href: "#/examples/logs", current: true },
  { label: "Settings", icon: "settings", href: "#/examples/settings" },
];

const nodeOptions = [
  { value: "lan-cache-01", label: "lan-cache-01" },
  { value: "lan-cache-02", label: "lan-cache-02" },
  { value: "lan-cache-03", label: "lan-cache-03" },
  { value: "lan-cache-04", label: "lan-cache-04" },
];

const logEntries = ref<AeLogEntry[]>([
  {
    id: 1,
    lineNumber: 1,
    timestamp: "14:02:03.118",
    level: "info",
    source: "lancache",
    message: "cache hit steam/depot/730/chunk/9f2c1a  612 KB  0.8 ms",
  },
  {
    id: 2,
    lineNumber: 2,
    timestamp: "14:02:03.402",
    level: "info",
    source: "lancache",
    message: "cache hit steam/depot/730/chunk/9f2c1b  1.0 MB  1.1 ms",
  },
  {
    id: 3,
    lineNumber: 3,
    timestamp: "14:02:04.077",
    level: "debug",
    source: "nginx",
    message: "worker 3 accepted 10.20.4.31:51822 (214 active)",
  },
  {
    id: 4,
    lineNumber: 4,
    timestamp: "14:02:05.214",
    level: "warn",
    source: "lancache",
    message: "cache miss steam/depot/2807960/chunk/0c91de, fetching upstream",
  },
  {
    id: 5,
    lineNumber: 5,
    timestamp: "14:02:05.980",
    level: "info",
    source: "lancache",
    message: "stored steam/depot/2807960/chunk/0c91de  1.0 MB  upstream 412 ms",
  },
  {
    id: 6,
    lineNumber: 6,
    timestamp: "14:02:07.009",
    level: "debug",
    source: "nginx",
    message: "slice 2807960/0c91df range 1048576-2097151 served from disk",
  },
  {
    id: 7,
    lineNumber: 7,
    timestamp: "14:02:08.126",
    level: "warn",
    source: "disk",
    message: "/srv/cache at 94% (eviction starts at 95%)",
  },
  {
    id: 8,
    lineNumber: 8,
    timestamp: "14:02:09.380",
    level: "info",
    source: "lancache",
    message: "cache hit epic/Fortnite/Pak/chunk/aa07  1.0 MB  0.9 ms",
  },
  {
    id: 9,
    lineNumber: 9,
    timestamp: "14:02:10.004",
    level: "error",
    source: "lancache",
    message:
      "upstream timeout after 10000 ms: lancache-dl.example.net/depot/578080/chunk/11b2 (attempt 1 of 3)",
  },
  {
    id: 10,
    lineNumber: 10,
    timestamp: "14:02:13.455",
    level: "info",
    source: "lancache",
    message: "stored epic/Fortnite/Pak/chunk/aa08  1.0 MB  upstream 188 ms",
  },
  {
    id: 11,
    lineNumber: 11,
    timestamp: "14:02:14.771",
    level: "warn",
    source: "lancache",
    message: "retrying depot/578080/chunk/11b2 via upstream 2 (attempt 2 of 3)",
  },
  {
    id: 12,
    lineNumber: 12,
    timestamp: "14:02:16.088",
    level: "info",
    source: "lancache",
    message: "cache hit riot/valorant/patch/chunk/77e1  1.0 MB  0.7 ms",
  },
  {
    id: 13,
    lineNumber: 13,
    timestamp: "14:02:17.664",
    level: "info",
    source: "lancache",
    message: "cache hit steam/depot/730/chunk/9f2c1c  1.0 MB  0.9 ms",
  },
  {
    id: 14,
    lineNumber: 14,
    timestamp: "14:02:19.041",
    level: "info",
    source: "lancache",
    message: "stored depot/578080/chunk/11b2  1.0 MB  upstream 2 640 ms",
  },
  {
    id: 15,
    lineNumber: 15,
    timestamp: "14:02:20.318",
    level: "debug",
    source: "nginx",
    message: "keepalive pool: 38 idle, 214 active",
  },
]);

const feedTemplates: readonly Omit<AeLogEntry, "id" | "lineNumber" | "timestamp">[] = [
  {
    level: "info",
    source: "lancache",
    message: "cache hit steam/depot/730/chunk/9f2c2a  1.0 MB  0.8 ms",
  },
  {
    level: "info",
    source: "lancache",
    message: "cache hit steam/depot/730/chunk/9f2c2b  1.0 MB  0.7 ms",
  },
  {
    level: "warn",
    source: "lancache",
    message: "cache miss steam/depot/2807960/chunk/0c91ef, fetching upstream",
  },
  { level: "debug", source: "nginx", message: "worker 1 accepted 10.20.4.77:40113 (215 active)" },
  {
    level: "error",
    source: "lancache",
    message: "upstream reset by peer: lancache-dl.example.net (attempt 1 of 3)",
  },
];

let feedCursor = 0;
let feedTimer: ReturnType<typeof setInterval> | undefined;

function nowStamp(): string {
  const d = new Date();
  const pad = (n: number, len = 2) => String(n).padStart(len, "0");
  return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}.${pad(d.getMilliseconds(), 3)}`;
}

onMounted(() => {
  feedTimer = setInterval(() => {
    const sample = feedTemplates[feedCursor % feedTemplates.length]!;
    feedCursor += 1;
    const nextNum = (logEntries.value[logEntries.value.length - 1]?.lineNumber ?? 0) + 1;
    const updated = [
      ...logEntries.value,
      { id: nextNum, lineNumber: nextNum, timestamp: nowStamp(), ...sample },
    ];
    logEntries.value = updated.slice(-500);
  }, 2400);
});

onBeforeUnmount(() => {
  clearInterval(feedTimer);
});

const auditEntries: readonly AeAuditEntry[] = [
  {
    id: 1,
    timestamp: "13 Dec, 14:02",
    actor: "jess",
    action: "Restarted node",
    target: "lan-cache-02",
    ipAddress: "203.0.113.24",
    outcome: "Succeeded",
    outcomeTone: "success",
    category: "Configuration",
  },
  {
    id: 2,
    timestamp: "13 Dec, 13:48",
    actor: "prefill-bot",
    action: "Started prefill",
    target: "steam, 62 titles",
    ipAddress: "10.20.0.9",
    outcome: "Succeeded",
    outcomeTone: "success",
    category: "Prefill",
  },
  {
    id: 3,
    timestamp: "13 Dec, 13:31",
    actor: "jess",
    action: "Changed eviction threshold",
    target: "95% to 92%",
    ipAddress: "203.0.113.24",
    outcome: "Succeeded",
    outcomeTone: "success",
    category: "Configuration",
  },
  {
    id: 4,
    timestamp: "13 Dec, 12:15",
    actor: "tomk",
    action: "Drained clients",
    target: "lan-cache-04",
    ipAddress: "10.20.0.12",
    outcome: "Succeeded",
    outcomeTone: "success",
    category: "Configuration",
  },
  {
    id: 5,
    timestamp: "13 Dec, 11:09",
    actor: "unknown",
    action: "Failed sign-in",
    target: "lancache admin",
    ipAddress: "192.0.2.88",
    outcome: "Denied",
    outcomeTone: "danger",
    category: "Sign-ins",
  },
  {
    id: 6,
    timestamp: "13 Dec, 09:40",
    actor: "ali",
    action: "Added upstream DNS",
    target: "1.1.1.1",
    ipAddress: "10.20.0.14",
    outcome: "Succeeded",
    outcomeTone: "success",
    category: "Configuration",
  },
  {
    id: 7,
    timestamp: "12 Dec, 22:03",
    actor: "prefill-bot",
    action: "Started prefill",
    target: "epic, 18 titles",
    ipAddress: "10.20.0.9",
    outcome: "Failed",
    outcomeTone: "danger",
    category: "Prefill",
  },
];

const auditCategories = ["Sign-ins", "Configuration", "Prefill"] as const;
const tabs = [
  { id: "live", label: "Live log" },
  { id: "audit", label: "Audit log" },
];
</script>

<template>
  <AppExampleShell
    variant="navbar"
    header-ink
    brand-name="lancache"
    :navbar-items="navbarItems"
    show-notifications
    show-header-user-menu
    @navigate="(path) => emit('navigate', path)"
  >
    <div class="ae-stack ae-page ae-page--full">
      <header class="ae-page-header">
        <AeBreadcrumb
          :items="[
            { label: 'Severn LAN 12', href: '#/examples/dashboard' },
            { label: 'Nodes', href: '#/examples/dashboard' },
            { label: selectedNode, current: true },
          ]"
        />
        <div class="ae-page-header__main">
          <div class="ae-page-header__heading">
            <h1 class="ae-page-header__title">Logs</h1>
            <p class="ae-page-header__desc">
              Cache requests and system events for {{ selectedNode }}.
            </p>
          </div>
          <div class="ae-page-header__actions">
            <label class="ae-visually-hidden" for="ex-log-node">Node</label>
            <AeSelect
              id="ex-log-node"
              v-model="selectedNode"
              :options="nodeOptions"
              style="width: auto"
            />
            <AeButton
              variant="ghost"
              icon="download"
              @click="
                toast({
                  title: 'Log export queued',
                  message: `The last hour of ${selectedNode} lands in jess@example.net shortly.`,
                  tone: 'success',
                })
              "
            >
              Export
            </AeButton>
          </div>
        </div>
      </header>

      <AeTabs v-model="activeTab" :tabs="tabs" label="Log type">
        <template #live>
          <AeLogViewer :entries="logEntries" height="360px" />
        </template>
        <template #audit>
          <AeAuditLog
            :entries="auditEntries"
            title="Audit log"
            subtitle="Who changed what on this node"
            heading-tag="h2"
            :categories="auditCategories"
          />
        </template>
      </AeTabs>
    </div>
  </AppExampleShell>
</template>
