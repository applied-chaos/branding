<script setup lang="ts">
import type { AeBadgeTone, AeIconName, AeTone } from "@applied-entropy/core";
import {
  AeAccordion,
  AeAccordionItem,
  AeAlert,
  AeBadge,
  AeButton,
  AeCard,
  AeCheckbox,
  AeDescriptionList,
  AeDrawer,
  AeField,
  AeIcon,
  AeInput,
  AeList,
  AeModal,
  AeSegmented,
  AeTimeline,
  AeTimelineItem,
  useToast,
  type AeTimelineTone,
} from "@applied-entropy/vue";
import { computed, ref } from "vue";
import StandaloneExampleFrame from "./_shared/StandaloneExampleFrame.vue";

const emit = defineEmits<{
  navigate: [path: string];
}>();

const { toast } = useToast();

type ServiceState = "operational" | "maintenance" | "degraded" | "partial" | "major";
type UpdateStatus =
  | "investigating"
  | "identified"
  | "monitoring"
  | "resolved"
  | "scheduled"
  | "in_progress"
  | "completed";
type ScenarioKey = "operational" | "degraded" | "major" | "maintenance";

interface StatusMeta {
  label: string;
  tone: AeBadgeTone;
  icon: AeIconName;
  rank: number;
}

const STATES: Record<ServiceState, StatusMeta> = {
  operational: { label: "Operational", tone: "success", icon: "circle-check", rank: 0 },
  maintenance: { label: "Under maintenance", tone: "accent", icon: "clock", rank: 1 },
  degraded: { label: "Degraded performance", tone: "warning", icon: "alert-circle", rank: 2 },
  partial: { label: "Partial outage", tone: "warning", icon: "alert-triangle", rank: 3 },
  major: { label: "Major outage", tone: "danger", icon: "circle-x", rank: 4 },
};

const STEPS: Record<
  UpdateStatus,
  { label: string; tone: AeBadgeTone; timelineTone: AeTimelineTone; icon: AeIconName }
> = {
  investigating: {
    label: "Investigating",
    tone: "danger",
    timelineTone: "danger",
    icon: "alert-circle",
  },
  identified: {
    label: "Identified",
    tone: "warning",
    timelineTone: "warning",
    icon: "info-circle",
  },
  monitoring: { label: "Monitoring", tone: "accent", timelineTone: "accent", icon: "refresh" },
  resolved: { label: "Resolved", tone: "success", timelineTone: "success", icon: "circle-check" },
  scheduled: {
    label: "Scheduled",
    tone: "neutral",
    timelineTone: "neutral",
    icon: "calendar-event",
  },
  in_progress: { label: "In progress", tone: "accent", timelineTone: "accent", icon: "clock" },
  completed: { label: "Completed", tone: "success", timelineTone: "success", icon: "circle-check" },
};

const DAY = 86_400_000;
const NOW = Date.parse("2026-12-14T14:05Z");
const TODAY0 = Math.floor(NOW / DAY) * DAY;
const WD = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;
const MO = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

const pad = (n: number) => String(n).padStart(2, "0");
const at = (s: string) => Date.parse(`${s}Z`);
const hm = (t: number) => {
  const d = new Date(t);
  return `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`;
};
const dayLabel = (t: number) => {
  const d = new Date(t);
  return `${WD[d.getUTCDay()]} ${d.getUTCDate()} ${MO[d.getUTCMonth()]}`;
};
const stamp = (t: number) => `${t >= TODAY0 && t < TODAY0 + DAY ? "Today" : dayLabel(t)}, ${hm(t)}`;
const iso = (t: number) => new Date(t).toISOString().slice(0, 16);

function worstState(list: readonly ServiceState[]): ServiceState {
  return list.reduce<ServiceState>(
    (acc, cur) => (STATES[cur].rank > STATES[acc].rank ? cur : acc),
    "operational",
  );
}

interface ComponentDef {
  id: string;
  group: "public" | "event" | "platform";
  name: string;
  note: string;
}

const GROUPS = [
  { id: "public", name: "Public" },
  { id: "event", name: "Event network" },
  { id: "platform", name: "Platform" },
] as const;

const COMPONENTS: readonly ComponentDef[] = [
  { id: "website", group: "public", name: "Website", note: "appliedentropy.dev" },
  { id: "tickets", group: "public", name: "Tickets and registration", note: "Checkout, seat map" },
  { id: "musicparty", group: "public", name: "Music Party", note: "Shared queue" },
  { id: "stream", group: "public", name: "Stream", note: "Ingest and playback" },
  { id: "aperture", group: "event", name: "Aperture (Wi-Fi)", note: "Captive portal, vouchers" },
  { id: "lancache", group: "event", name: "lancache", note: "Game download cache" },
  { id: "dns", group: "event", name: "DNS", note: "Venue resolvers" },
  { id: "api", group: "platform", name: "API", note: "Public and voucher API" },
  { id: "signin", group: "platform", name: "Sign-in", note: "Accounts and sessions" },
];

const compName = (id: string) => COMPONENTS.find((c) => c.id === id)?.name ?? id;

interface IncidentUpdate {
  status: UpdateStatus;
  at: number;
  text: string;
}

interface StatusRecord {
  id: string;
  type: "incident" | "maintenance";
  title: string;
  comps: readonly string[];
  impact: Record<string, ServiceState>;
  updates: readonly IncidentUpdate[];
  from?: number;
  to?: number;
}

function makeRecord(
  id: string,
  type: "incident" | "maintenance",
  title: string,
  impactOrMap: ServiceState | Record<string, ServiceState>,
  comps: readonly string[],
  updates: readonly [UpdateStatus, string, string][],
  win?: readonly [string, string],
): StatusRecord {
  const impact =
    typeof impactOrMap === "string"
      ? Object.fromEntries(comps.map((c) => [c, impactOrMap]))
      : impactOrMap;
  const parsedUpdates = updates
    .map(([status, ts, text]) => ({ status, at: at(ts), text }))
    .sort((a, b) => b.at - a.at);
  return {
    id,
    type,
    title,
    comps,
    impact,
    updates: parsedUpdates,
    ...(win ? { from: at(win[0]), to: at(win[1]) } : {}),
  };
}

const latestUpdate = (r: StatusRecord) => r.updates[0]!;
const startOf = (r: StatusRecord) => r.from ?? r.updates[r.updates.length - 1]!.at;
const isDone = (r: StatusRecord) => ["resolved", "completed"].includes(latestUpdate(r).status);
const recordImpact = (r: StatusRecord): ServiceState => worstState(Object.values(r.impact));
const windowText = (r: StatusRecord) => {
  if (!r.from || !r.to) {
    return "";
  }
  const same = dayLabel(r.from) === dayLabel(r.to);
  return `${dayLabel(r.from)}, ${hm(r.from)} to ${same ? "" : `${dayLabel(r.to)}, `}${hm(r.to)}`;
};

const PAST: readonly StatusRecord[] = [
  makeRecord(
    "i-voucher",
    "incident",
    "Voucher redemption failing on the captive portal",
    "partial",
    ["aperture", "api"],
    [
      [
        "investigating",
        "2026-12-12T21:10",
        "Guests report that voucher codes are rejected at sign-in. We are looking into it.",
      ],
      [
        "identified",
        "2026-12-12T21:32",
        "The voucher API is timing out on a slow query after tonight's import of 400 new vouchers.",
      ],
      [
        "monitoring",
        "2026-12-12T22:05",
        "We added the missing index and redemption works again. Watching error rates.",
      ],
      [
        "resolved",
        "2026-12-12T22:40",
        "Redemption has been stable for 35 minutes. This incident is resolved.",
      ],
    ],
  ),
  makeRecord(
    "i-steam",
    "incident",
    "Slower Steam downloads on the event network",
    "degraded",
    ["lancache"],
    [
      [
        "investigating",
        "2026-12-11T18:20",
        "Steam downloads are slower than usual for some guests.",
      ],
      ["identified", "2026-12-11T18:48", "One cache node is serving from a failing disk."],
      [
        "monitoring",
        "2026-12-11T19:30",
        "The node is drained and its clients moved to the other three. Throughput is back to normal.",
      ],
      ["resolved", "2026-12-11T20:15", "All nodes are healthy. This incident is resolved."],
    ],
  ),
  makeRecord(
    "i-checkout",
    "incident",
    "Ticket checkout returning errors",
    "major",
    ["tickets", "api"],
    [
      [
        "investigating",
        "2026-12-09T10:02",
        "Checkout fails with a server error. Existing tickets are not affected.",
      ],
      [
        "identified",
        "2026-12-09T10:20",
        "The payment provider changed its webhook signature. Orders are paid but not confirmed.",
      ],
      [
        "monitoring",
        "2026-12-09T10:48",
        "We deployed a fix and are confirming the orders that were stuck.",
      ],
      [
        "resolved",
        "2026-12-09T11:30",
        "All stuck orders are confirmed and checkout is working. This incident is resolved.",
      ],
    ],
  ),
  makeRecord(
    "i-queue",
    "incident",
    "Music Party queue not updating",
    "degraded",
    ["musicparty"],
    [
      [
        "investigating",
        "2026-12-07T19:12",
        "Tracks added to the queue take several seconds to appear for other people.",
      ],
      ["identified", "2026-12-07T19:40", "The realtime relay is running out of connections."],
      [
        "resolved",
        "2026-12-07T20:05",
        "We raised the connection limit and restarted the relay. This incident is resolved.",
      ],
    ],
  ),
  makeRecord(
    "m-encoder",
    "maintenance",
    "Stream encoder upgrade",
    "maintenance",
    ["stream"],
    [
      [
        "scheduled",
        "2026-12-01T12:00",
        "We will upgrade the stream encoders. Live streams cannot start during the window.",
      ],
      ["in_progress", "2026-12-06T01:00", "The upgrade has started."],
      ["completed", "2026-12-06T01:50", "The encoders are upgraded and tested."],
    ],
    ["2026-12-06T01:00", "2026-12-06T02:00"],
  ),
  makeRecord(
    "i-dns",
    "incident",
    "DNS lookups timing out at the venue",
    "partial",
    ["dns", "lancache"],
    [
      [
        "investigating",
        "2026-12-04T16:45",
        "Some lookups on the event network time out. Retrying usually works.",
      ],
      [
        "identified",
        "2026-12-04T17:05",
        "One of the two resolvers stopped answering after an update.",
      ],
      ["monitoring", "2026-12-04T17:30", "The resolver is back and both are answering."],
      [
        "resolved",
        "2026-12-04T18:20",
        "Lookups have been reliable for 50 minutes. This incident is resolved.",
      ],
    ],
  ),
  makeRecord(
    "i-ingest",
    "incident",
    "Stream ingest dropping frames",
    "degraded",
    ["stream"],
    [
      ["investigating", "2026-12-01T20:10", "Viewers see stuttering in the live stream."],
      [
        "identified",
        "2026-12-01T20:25",
        "The ingest server is overloaded by a second test stream.",
      ],
      ["monitoring", "2026-12-01T20:40", "The test stream is stopped and playback is smooth."],
      ["resolved", "2026-12-01T21:00", "No further dropped frames. This incident is resolved."],
    ],
  ),
];

const LIVE = {
  uplink: makeRecord(
    "a-uplink",
    "incident",
    "Elevated latency on the event uplink",
    "degraded",
    ["lancache", "stream"],
    [
      [
        "investigating",
        "2026-12-14T12:30",
        "Downloads from the cache and the live stream are slower than usual. We are investigating.",
      ],
      [
        "identified",
        "2026-12-14T13:10",
        "Our upstream provider is seeing congestion on one of their links.",
      ],
      [
        "monitoring",
        "2026-12-14T13:55",
        "Traffic is rerouted over the backup link. Latency is improving but still above normal.",
      ],
    ],
  ),
  wifi: makeRecord(
    "a-wifi",
    "incident",
    "Wi-Fi sign-in unavailable",
    { aperture: "major", api: "partial" },
    ["aperture", "api"],
    [
      [
        "investigating",
        "2026-12-14T13:42",
        "Guests cannot sign in to the event Wi-Fi. Devices that are already connected keep working.",
      ],
      [
        "identified",
        "2026-12-14T14:01",
        "The portal database failed over and the voucher API is not reconnecting. We are restoring it.",
      ],
    ],
  ),
  dns: makeRecord(
    "a-dns",
    "incident",
    "Intermittent DNS resolution failures",
    "partial",
    ["dns"],
    [
      [
        "investigating",
        "2026-12-14T13:58",
        "Some DNS lookups on the event network are timing out. Retrying usually works.",
      ],
    ],
  ),
  tickets: makeRecord(
    "m-tickets",
    "maintenance",
    "Ticketing database migration",
    "maintenance",
    ["tickets", "api"],
    [
      [
        "scheduled",
        "2026-12-09T10:00",
        "We will move the ticketing database to new hardware. Checkout and registration are unavailable and the API is read-only.",
      ],
      ["in_progress", "2026-12-14T14:00", "Maintenance has started."],
    ],
    ["2026-12-14T14:00", "2026-12-14T16:00"],
  ),
};

const UPCOMING: readonly StatusRecord[] = [
  makeRecord(
    "m-disks",
    "maintenance",
    "Cache disk replacement",
    "maintenance",
    ["lancache"],
    [
      [
        "scheduled",
        "2026-12-12T09:00",
        "We are replacing two cache disks. Downloads keep working from the other nodes but the hit rate drops while they refill.",
      ],
    ],
    ["2026-12-19T02:00", "2026-12-19T04:00"],
  ),
  makeRecord(
    "m-resolvers",
    "maintenance",
    "DNS resolver upgrade",
    "maintenance",
    ["dns"],
    [
      [
        "scheduled",
        "2026-12-13T09:00",
        "We will upgrade each resolver in turn. Expect a few seconds of failed lookups as each one restarts.",
      ],
    ],
    ["2026-12-22T22:00", "2026-12-22T23:00"],
  ),
  makeRecord(
    "m-portal",
    "maintenance",
    "Aperture portal update",
    "maintenance",
    ["aperture"],
    [
      [
        "scheduled",
        "2026-12-13T09:30",
        "We will deploy the new sign-in page. Guests cannot sign in to the Wi-Fi during the window.",
      ],
    ],
    ["2027-01-09T02:00", "2027-01-09T03:30"],
  ),
];

const SCENARIOS: Record<ScenarioKey, { label: string; live: readonly StatusRecord[] }> = {
  operational: { label: "All operational", live: [] },
  degraded: { label: "Degraded", live: [LIVE.uplink] },
  major: { label: "Major outage", live: [LIVE.wifi, LIVE.dns] },
  maintenance: { label: "Maintenance", live: [LIVE.tickets] },
};

const DETERMINISTIC_HISTORY_SEED = 0xae90;

interface DaySlot {
  min: Record<Exclude<ServiceState, "operational">, number>;
  items: { title: string; minutes: number; st: ServiceState }[];
}

function buildDeterministicNinetyDayHistory(): Record<string, DaySlot[]> {
  let seed = DETERMINISTIC_HISTORY_SEED;
  const rng = () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const emptyDay = (): DaySlot => ({
    min: { degraded: 0, partial: 0, major: 0, maintenance: 0 },
    items: [],
  });
  const map: Record<string, DaySlot[]> = Object.fromEntries(
    COMPONENTS.map((c) => [c.id, Array.from({ length: 90 }, emptyDay)]),
  );
  const pool: Record<Exclude<ServiceState, "operational">, string> = {
    degraded: "Elevated latency",
    partial: "Intermittent errors",
    major: "Service unavailable",
    maintenance: "Scheduled maintenance",
  };
  for (const c of COMPONENTS) {
    for (let i = 0; i < 75; i++) {
      if (rng() >= 0.055) {
        continue;
      }
      const r = rng();
      const st: Exclude<ServiceState, "operational"> =
        r < 0.5 ? "degraded" : r < 0.75 ? "partial" : r < 0.85 ? "major" : "maintenance";
      const mins = 10 + Math.floor(rng() * (st === "major" ? 80 : 140));
      const day = map[c.id]![i]!;
      day.min[st] += mins;
      day.items.push({ title: pool[st], minutes: mins, st });
    }
  }
  for (const r of PAST) {
    const end = isDone(r) ? latestUpdate(r).at : NOW;
    const from = r.updates.find((u) => u.status === "in_progress")?.at ?? startOf(r);
    const minutes = Math.max(1, Math.round((end - from) / 60_000));
    const idx = 89 - Math.floor((TODAY0 - Math.floor(from / DAY) * DAY) / DAY);
    if (idx >= 0 && idx < 90) {
      for (const [cid, st] of Object.entries(r.impact)) {
        if (st !== "operational" && map[cid]?.[idx]) {
          map[cid]![idx]!.min[st] += minutes;
          map[cid]![idx]!.items.push({ title: r.title, minutes, st });
        }
      }
    }
  }
  return map;
}

const baselineHistory = buildDeterministicNinetyDayHistory();

const scenario = ref<ScenarioKey>("degraded");
const activeDrawerRecord = ref<StatusRecord | null>(null);
const drawerOpen = computed({
  get: () => activeDrawerRecord.value !== null,
  set: (val: boolean) => {
    if (!val) {
      activeDrawerRecord.value = null;
    }
  },
});

const subscribeOpen = ref(false);
const subscribeEmail = ref("");
const subIncidents = ref(true);
const subMaint = ref(true);

const activeLive = computed(() => SCENARIOS[scenario.value].live);

const currentStates = computed<Record<string, ServiceState>>(() => {
  const out: Record<string, ServiceState> = Object.fromEntries(
    COMPONENTS.map((c) => [c.id, "operational" as ServiceState]),
  );
  for (const r of activeLive.value) {
    for (const [cid, st] of Object.entries(r.impact)) {
      out[cid] = worstState([out[cid] ?? "operational", st]);
    }
  }
  return out;
});

const overallState = computed<ServiceState>(() => worstState(Object.values(currentStates.value)));
const affectedCount = computed(
  () => Object.values(currentStates.value).filter((s) => s !== "operational").length,
);

const overallBanner = computed<{
  tone: "success" | "info" | "warning" | "danger";
  title: string;
  body: string;
}>(() => {
  const st = overallState.value;
  const total = COMPONENTS.length;
  const aff = affectedCount.value;
  const updated = `Updated ${hm(NOW)}.`;
  if (st === "operational") {
    return {
      tone: "success",
      title: "All systems operational",
      body: `All ${total} components are working normally. ${updated}`,
    };
  }
  if (st === "maintenance") {
    return {
      tone: "info",
      title: "Scheduled maintenance in progress",
      body: `${aff} of ${total} components are under planned maintenance. ${updated}`,
    };
  }
  if (st === "degraded") {
    return {
      tone: "warning",
      title: "Some systems degraded",
      body: `${aff} of ${total} components are slower than usual. ${updated}`,
    };
  }
  if (st === "partial") {
    return {
      tone: "warning",
      title: "Partial outage",
      body: `${aff} of ${total} components are affected. See the active incidents below. ${updated}`,
    };
  }
  return {
    tone: "danger",
    title: "Major outage",
    body: `${aff} of ${total} components are affected. See the active incidents below. ${updated}`,
  };
});

function cardToneFor(r: StatusRecord): AeTone {
  if (r.type === "maintenance") {
    return "info";
  }
  return STATES[recordImpact(r)].rank >= 4 ? "danger" : "warning";
}

function componentBars(compId: string) {
  const base = baselineHistory[compId]!;
  const liveState = currentStates.value[compId] ?? "operational";
  const days = base.map((slot, i) => {
    const present = (Object.keys(slot.min) as Exclude<ServiceState, "operational">[]).filter(
      (k) => slot.min[k] > 0,
    );
    let state: ServiceState = worstState(present.length ? present : ["operational"]);
    if (i === 89 && liveState !== "operational") {
      state = worstState([state, liveState]);
    }
    const down = slot.min.major + 0.3 * slot.min.partial;
    const uptime = 100 - (down / 1440) * 100;
    const t = TODAY0 - (89 - i) * DAY;
    const label = `${dayLabel(t)}${i === 89 ? " (today)" : ""}`;
    const aria = `${label}: ${STATES[state].label}, ${uptime.toFixed(2)}% uptime, ${
      slot.items.length
        ? `${slot.items.length} ${slot.items.length === 1 ? "incident" : "incidents"}`
        : "no incidents"
    }`;
    return { i, state, uptime, aria };
  });
  const average = days.reduce((sum, d) => sum + d.uptime, 0) / 90;
  return { days, uptimeText: `${average.toFixed(2)}%` };
}

const historyDays = computed(() => {
  const all = [...activeLive.value, ...PAST];
  return Array.from({ length: 14 }, (_, i) => {
    const t = TODAY0 - i * DAY;
    const records = all
      .filter((r) => Math.floor(startOf(r) / DAY) * DAY === t)
      .sort((a, b) => startOf(b) - startOf(a));
    return {
      t,
      heading: `${t === TODAY0 ? "Today, " : ""}${dayLabel(t)}`,
      records,
    };
  });
});

function handleBarKeydown(event: KeyboardEvent): void {
  const target = event.currentTarget as HTMLElement | null;
  const parent = target?.parentElement;
  if (!target || !parent) {
    return;
  }
  const bars = Array.from(parent.children) as HTMLElement[];
  const idx = bars.indexOf(target);
  const nextMap: Record<string, number> = {
    ArrowLeft: idx - 1,
    ArrowRight: idx + 1,
    Home: 0,
    End: bars.length - 1,
  };
  const nextIdx = nextMap[event.key];
  if (nextIdx === undefined) {
    return;
  }
  event.preventDefault();
  const clamped = Math.max(0, Math.min(bars.length - 1, nextIdx));
  target.tabIndex = -1;
  const nextEl = bars[clamped]!;
  nextEl.tabIndex = 0;
  nextEl.focus();
}

function handleSubscribe(): void {
  subscribeOpen.value = false;
  toast({
    title: "Subscribed",
    message: `Updates will go to ${subscribeEmail.value || "you@example.net"}. This is an example page, so nothing is sent.`,
    tone: "success",
  });
  subscribeEmail.value = "";
}

const siteNavLinks = [
  { label: "Components", href: "#ex-status-components" },
  { label: "Maintenance", href: "#ex-status-maintenance" },
  { label: "History", href: "#ex-status-history" },
] as const;

const footerLinks = [
  { label: "Docs", href: "#/components" },
  { label: "Source", href: "https://github.com/applied-chaos/branding" },
  { label: "Examples", href: "#/examples" },
] as const;
</script>

<template>
  <StandaloneExampleFrame
    mode="flow"
    main-class="sc-ex-status-main"
    :site-nav-links="siteNavLinks"
    :footer-links="footerLinks"
    @navigate="(path) => emit('navigate', path)"
  >
    <template #nav-actions>
      <AeButton variant="primary" size="sm" icon="bell" @click="subscribeOpen = true">
        Subscribe to updates
      </AeButton>
    </template>

    <div class="ae-container">
      <div class="sc-ex-status-demo" role="group" aria-labelledby="ex-st-demo-l">
        <span id="ex-st-demo-l">Demo scenario</span>
        <AeSegmented
          v-model="scenario"
          name="ex-status-scenario"
          aria-labelledby="ex-st-demo-l"
          :options="[
            { value: 'operational', label: 'All operational' },
            { value: 'degraded', label: 'Degraded' },
            { value: 'major', label: 'Major outage' },
            { value: 'maintenance', label: 'Maintenance' },
          ]"
        />
      </div>

      <header class="ae-page-header">
        <div class="ae-page-header__main">
          <div class="ae-page-header__heading">
            <h1 class="ae-page-header__title">Applied Entropy status</h1>
            <p class="ae-page-header__desc">
              Live status of the websites, event network and platform services we run for LAN
              events. Times are GMT.
            </p>
          </div>
        </div>
      </header>

      <div class="sc-ex-status-overall" role="status" aria-live="polite">
        <AeAlert :tone="overallBanner.tone" :title="overallBanner.title">
          <template #icon>
            <AeIcon :name="STATES[overallState].icon" class="ae-alert__icon" />
          </template>
          {{ overallBanner.body }}
        </AeAlert>
      </div>

      <section
        v-if="activeLive.length > 0"
        class="sc-ex-status-section"
        aria-labelledby="ex-st-active-h"
      >
        <h2 id="ex-st-active-h">Active incidents</h2>
        <div class="sc-ex-status-cards">
          <AeCard
            v-for="r in activeLive"
            :key="r.id"
            :tone="cardToneFor(r)"
            heading-tag="h3"
            :subtitle="
              r.type === 'maintenance' && r.from && r.to
                ? `Planned, ${hm(r.from)} to ${hm(r.to)}`
                : `Started ${stamp(startOf(r))}`
            "
          >
            <template #title>
              <button class="sc-ex-status-link" type="button" @click="activeDrawerRecord = r">
                {{ r.title }}
              </button>
            </template>

            <template #actions>
              <AeBadge
                :tone="STATES[recordImpact(r)].tone"
                :outline="recordImpact(r) === 'partial'"
                :icon="STATES[recordImpact(r)].icon"
              >
                {{ STATES[recordImpact(r)].label }}
              </AeBadge>
              <AeBadge
                :tone="STEPS[latestUpdate(r).status].tone"
                :icon="STEPS[latestUpdate(r).status].icon"
              >
                {{ STEPS[latestUpdate(r).status].label }}
              </AeBadge>
            </template>

            <p class="sc-ex-status-latest">
              <strong>{{ STEPS[latestUpdate(r).status].label }}.</strong>
              {{ latestUpdate(r).text }}
              <time :datetime="iso(latestUpdate(r).at)">{{ hm(latestUpdate(r).at) }}</time>
            </p>

            <template #footer>
              <div class="sc-ex-status-chips" aria-label="Affected components">
                <AeBadge
                  v-for="cid in r.comps"
                  :key="cid"
                  :tone="STATES[r.impact[cid]!].tone"
                  :outline="r.impact[cid] === 'partial'"
                  :icon="STATES[r.impact[cid]!].icon"
                >
                  {{ compName(cid) }}
                </AeBadge>
              </div>
              <AeButton variant="ghost" size="sm" @click="activeDrawerRecord = r">
                View timeline
              </AeButton>
            </template>
          </AeCard>
        </div>
      </section>

      <section
        id="ex-status-components"
        class="sc-ex-status-section"
        aria-labelledby="ex-st-comp-h"
      >
        <h2 id="ex-st-comp-h">Components</h2>
        <p class="sc-ex-status-sub">
          Uptime over the last 90 days, one bar per day. Hover or focus a bar for details; use the
          arrow keys to move along it.
        </p>

        <ul class="sc-ex-status-key" aria-label="Key">
          <li v-for="(meta, key) in STATES" :key="key" :data-state="key">
            <i aria-hidden="true" />{{ meta.label }}
          </li>
        </ul>

        <div class="sc-ex-status-groups">
          <AeAccordion v-for="group in GROUPS" :key="group.id" class="sc-ex-status-group">
            <AeAccordionItem open>
              <template #summary>
                <span class="sc-ex-status-sum">
                  <span>{{ group.name }}</span>
                  <span class="sc-ex-status-count">
                    {{ COMPONENTS.filter((c) => c.group === group.id).length }} components
                  </span>
                </span>
                <AeBadge
                  :tone="
                    STATES[
                      worstState(
                        COMPONENTS.filter((c) => c.group === group.id).map(
                          (c) => currentStates[c.id] ?? 'operational',
                        ),
                      )
                    ].tone
                  "
                  :icon="
                    STATES[
                      worstState(
                        COMPONENTS.filter((c) => c.group === group.id).map(
                          (c) => currentStates[c.id] ?? 'operational',
                        ),
                      )
                    ].icon
                  "
                >
                  {{
                    STATES[
                      worstState(
                        COMPONENTS.filter((c) => c.group === group.id).map(
                          (c) => currentStates[c.id] ?? "operational",
                        ),
                      )
                    ].label
                  }}
                </AeBadge>
              </template>

              <ul class="sc-ex-status-rows">
                <li v-for="comp in COMPONENTS.filter((c) => c.group === group.id)" :key="comp.id">
                  <div class="sc-ex-status-row-head">
                    <span class="sc-ex-status-row-name">{{ comp.name }}</span>
                    <span class="sc-ex-status-row-note">{{ comp.note }}</span>
                    <AeBadge
                      :tone="STATES[currentStates[comp.id] ?? 'operational'].tone"
                      :outline="currentStates[comp.id] === 'partial'"
                      :icon="STATES[currentStates[comp.id] ?? 'operational'].icon"
                    >
                      {{ STATES[currentStates[comp.id] ?? "operational"].label }}
                    </AeBadge>
                  </div>

                  <div
                    class="sc-ex-status-bars"
                    role="group"
                    :aria-label="`90 day history for ${comp.name}`"
                  >
                    <button
                      v-for="bar in componentBars(comp.id).days"
                      :key="bar.i"
                      type="button"
                      class="sc-ex-status-bar"
                      :data-state="bar.state"
                      :aria-label="bar.aria"
                      :title="bar.aria"
                      :tabindex="bar.i === 89 ? 0 : -1"
                      @keydown="handleBarKeydown"
                    />
                  </div>

                  <div class="sc-ex-status-row-foot">
                    <span>90 days ago</span>
                    <span
                      ><b>{{ componentBars(comp.id).uptimeText }}</b> uptime</span
                    >
                    <span>Today</span>
                  </div>
                </li>
              </ul>
            </AeAccordionItem>
          </AeAccordion>
        </div>
      </section>

      <section
        id="ex-status-maintenance"
        class="sc-ex-status-section"
        aria-labelledby="ex-st-maint-h"
      >
        <h2 id="ex-st-maint-h">Scheduled maintenance</h2>
        <AeList>
          <li v-for="m in UPCOMING" :key="m.id">
            <button
              class="ae-list__item ae-list__item--tall"
              type="button"
              @click="activeDrawerRecord = m"
            >
              <span class="ae-list__lead">
                <i class="ae-i ae-i-calendar-event" aria-hidden="true" />
              </span>
              <span class="ae-list__body">
                <span class="ae-list__title">{{ m.title }}</span>
                <span class="ae-list__meta">
                  {{ windowText(m) }} · {{ m.comps.map(compName).join(", ") }}
                </span>
              </span>
              <span class="ae-list__trail">
                <i class="ae-i ae-i-chevron-right" aria-hidden="true" />
              </span>
            </button>
          </li>
        </AeList>
      </section>

      <section id="ex-status-history" class="sc-ex-status-section" aria-labelledby="ex-st-hist-h">
        <h2 id="ex-st-hist-h">Past incidents</h2>
        <p class="sc-ex-status-sub">The last 14 days, newest first.</p>

        <div v-for="day in historyDays" :key="day.t" class="sc-ex-status-day">
          <h3>{{ day.heading }}</h3>
          <AeAccordion v-if="day.records.length > 0" class="sc-ex-status-hist">
            <AeAccordionItem v-for="r in day.records" :key="r.id">
              <template #summary>
                <span class="sc-ex-status-sum">
                  <span>{{ r.title }}</span>
                  <span class="sc-ex-status-count">
                    {{ r.type === "maintenance" ? "Maintenance, " : "" }}{{ hm(startOf(r))
                    }}{{ isDone(r) ? ` to ${hm(latestUpdate(r).at)}` : ", ongoing" }}
                  </span>
                </span>
                <AeBadge
                  v-if="r.type === 'incident'"
                  :tone="STATES[recordImpact(r)].tone"
                  :outline="recordImpact(r) === 'partial'"
                  :icon="STATES[recordImpact(r)].icon"
                >
                  {{ STATES[recordImpact(r)].label }}
                </AeBadge>
                <AeBadge
                  :tone="STEPS[latestUpdate(r).status].tone"
                  :icon="STEPS[latestUpdate(r).status].icon"
                >
                  {{ STEPS[latestUpdate(r).status].label }}
                </AeBadge>
              </template>

              <div class="sc-ex-status-chips" aria-label="Affected components">
                <AeBadge
                  v-for="cid in r.comps"
                  :key="cid"
                  :tone="STATES[r.impact[cid]!].tone"
                  :outline="r.impact[cid] === 'partial'"
                  :icon="STATES[r.impact[cid]!].icon"
                >
                  {{ compName(cid) }}
                </AeBadge>
              </div>

              <AeTimeline label="Updates, newest first">
                <AeTimelineItem
                  v-for="(u, idx) in r.updates"
                  :key="idx"
                  :title="STEPS[u.status].label"
                  :time="stamp(u.at)"
                  :datetime="iso(u.at)"
                  :description="u.text"
                  :icon="STEPS[u.status].icon"
                  :tone="STEPS[u.status].timelineTone"
                />
              </AeTimeline>
            </AeAccordionItem>
          </AeAccordion>
          <p v-else>No incidents reported.</p>
        </div>
      </section>
    </div>

    <AeDrawer
      v-model:open="drawerOpen"
      :title="activeDrawerRecord?.title"
      :description="
        activeDrawerRecord
          ? activeDrawerRecord.type === 'maintenance'
            ? `Scheduled maintenance, ${windowText(activeDrawerRecord)}`
            : `Incident, started ${stamp(startOf(activeDrawerRecord))}`
          : undefined
      "
    >
      <div v-if="activeDrawerRecord" class="ae-stack">
        <AeDescriptionList
          columns
          :items="[
            { term: 'Status', description: STEPS[latestUpdate(activeDrawerRecord).status].label },
            {
              term: activeDrawerRecord.type === 'maintenance' ? 'Effect' : 'Impact',
              description: STATES[recordImpact(activeDrawerRecord)].label,
            },
            {
              term: 'Affected',
              description: activeDrawerRecord.comps.map(compName).join(', '),
            },
          ]"
        />
        <h3>Updates</h3>
        <AeTimeline label="Updates, newest first">
          <AeTimelineItem
            v-for="(u, idx) in activeDrawerRecord.updates"
            :key="idx"
            :title="STEPS[u.status].label"
            :time="stamp(u.at)"
            :datetime="iso(u.at)"
            :description="u.text"
            :icon="STEPS[u.status].icon"
            :tone="STEPS[u.status].timelineTone"
          />
        </AeTimeline>
      </div>
    </AeDrawer>

    <AeModal
      v-model:open="subscribeOpen"
      title="Subscribe to updates"
      description="We email you when an incident starts, changes or is resolved."
      size="sm"
    >
      <form id="ex-status-sub" class="ae-stack" @submit.prevent="handleSubscribe">
        <AeField label="Email address" required>
          <AeInput
            v-model="subscribeEmail"
            type="email"
            autocomplete="email"
            placeholder="you@example.net"
            required
          />
        </AeField>
        <AeField label="Tell me about" label-tag="span">
          <div class="ae-check-group">
            <AeCheckbox v-model="subIncidents">Incidents</AeCheckbox>
            <AeCheckbox v-model="subMaint">Scheduled maintenance</AeCheckbox>
          </div>
        </AeField>
      </form>
      <template #footer>
        <AeButton variant="ghost" @click="subscribeOpen = false">Cancel</AeButton>
        <AeButton variant="primary" type="submit" form="ex-status-sub">Subscribe</AeButton>
      </template>
    </AeModal>
  </StandaloneExampleFrame>
</template>
