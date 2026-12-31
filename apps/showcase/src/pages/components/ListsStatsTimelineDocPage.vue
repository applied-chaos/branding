<script setup lang="ts">
import {
  AeAvatar,
  AeBadge,
  AeDescriptionList,
  AeList,
  AeListItem,
  AeStat,
  AeStats,
  AeStatus,
  AeTimeline,
  AeTimelineItem,
} from "@applied-entropy/vue";
import ComponentDocFrame from "../../components/ComponentDocFrame.vue";
import DemoStage from "../../components/DemoStage.vue";
import type { ApiClassRow, ApiPropRow, ApiSlotRow } from "../../components/apiTypes.js";

const listNative = `<div class="ae-stack">
  <ul class="ae-list" aria-label="Projects (Native)">
    <li><a class="ae-list__item" href="#/components/lists-stats-timeline" aria-current="true"><span class="ae-list__lead"><i class="ae-i ae-i-server" aria-hidden="true"></i></span><span class="ae-list__body"><span class="ae-list__title">lancache</span><span class="ae-list__meta">LAN game-download cache</span></span><span class="ae-list__trail"><i class="ae-i ae-i-chevron-right" aria-hidden="true"></i></span></a></li>
    <li><a class="ae-list__item" href="#/components/lists-stats-timeline"><span class="ae-list__lead"><i class="ae-i ae-i-broadcast" aria-hidden="true"></i></span><span class="ae-list__body"><span class="ae-list__title">atemlib</span><span class="ae-list__meta">ATEM switcher library</span></span><span class="ae-list__trail"><i class="ae-i ae-i-chevron-right" aria-hidden="true"></i></span></a></li>
    <li><div class="ae-list__item ae-list__item--tall"><span class="ae-list__lead"><span class="ae-avatar" aria-hidden="true">PN</span></span><span class="ae-list__body"><span class="ae-list__title">Priya N</span><span class="ae-list__meta">Cache wrangler</span></span><span class="ae-list__trail"><span class="ae-badge ae-badge--success">On site</span></span></div></li>
  </ul>
</div>`;

const listVue = `<AeList label="Projects">
  <AeListItem title="lancache" meta="LAN game-download cache" icon="server" href="#/components/lists-stats-timeline" current chevron />
  <AeListItem title="atemlib" meta="ATEM switcher library" icon="broadcast" href="#/components/lists-stats-timeline" chevron />
  <AeListItem title="Priya N" meta="Cache wrangler" tall>
    <template #lead><AeAvatar name="Priya N" /></template>
    <template #trail><AeBadge tone="success">On site</AeBadge></template>
  </AeListItem>
</AeList>`;

const dlNative = `<dl class="ae-dl ae-dl--cols">
  <div><dt>Hostname</dt><dd>cache-01.severn.lan</dd></div>
  <div><dt>Image</dt><dd><code>lancachenet/monolithic:latest</code></dd></div>
  <div><dt>Status</dt><dd><span class="ae-status ae-status--online">Online</span></dd></div>
  <div><dt>Uptime</dt><dd>41 days</dd></div>
</dl>`;

const dlVue = `<AeDescriptionList cols :items="nodeFacts">
  <template #description-image><code>lancachenet/monolithic:latest</code></template>
  <template #description-status><AeStatus status="online" /></template>
</AeDescriptionList>`;

const nodeFacts = [
  { key: "host", term: "Hostname", description: "cache-01.severn.lan" },
  { key: "image", term: "Image", description: "lancachenet/monolithic:latest" },
  { key: "status", term: "Status", description: "Online" },
  { key: "uptime", term: "Uptime", description: "41 days" },
];

const statsNative = `<dl class="ae-stats" aria-label="Cache metrics (Native)">
  <div class="ae-stat">
    <dt class="ae-stat__label">Cache hit rate</dt>
    <dd class="ae-stat__value">87<span class="ae-stat__unit">%</span></dd>
    <dd class="ae-stat__trend ae-stat__trend--good"><span class="ae-stat__delta"><i class="ae-i ae-i--sm ae-i-arrow-up" aria-hidden="true"></i><span class="ae-visually-hidden">Up </span>4.2 pts</span> vs Brum Bash 7</dd>
  </div>
  <div class="ae-stat">
    <dt class="ae-stat__label">Upstream traffic</dt>
    <dd class="ae-stat__value">148<span class="ae-stat__unit">GB</span></dd>
    <dd class="ae-stat__trend ae-stat__trend--good"><span class="ae-stat__delta"><i class="ae-i ae-i--sm ae-i-arrow-down" aria-hidden="true"></i><span class="ae-visually-hidden">Down </span>31%</span> vs Brum Bash 7</dd>
  </div>
  <div class="ae-stat">
    <dt class="ae-stat__label">Failed requests</dt>
    <dd class="ae-stat__value">37</dd>
    <dd class="ae-stat__trend ae-stat__trend--bad"><span class="ae-stat__delta"><i class="ae-i ae-i--sm ae-i-arrow-up" aria-hidden="true"></i><span class="ae-visually-hidden">Up </span>12</span> in the last hour</dd>
  </div>
</dl>`;

const statsVue = `<AeStats label="Cache metrics">
  <AeStat label="Cache hit rate" :value="87" unit="%" delta="4.2 pts" trend-direction="up" trend-tone="good" trend-context="vs Brum Bash 7" />
  <AeStat label="Upstream traffic" :value="148" unit="GB" delta="31%" trend-direction="down" trend-tone="good" trend-context="vs Brum Bash 7" />
  <AeStat label="Failed requests" :value="37" delta="12" trend-direction="up" trend-tone="bad" trend-context="in the last hour" />
</AeStats>`;

const timelineNative = `<ol class="ae-timeline" aria-label="Recent activity (Native)">
  <li>
    <span class="ae-timeline__marker ae-timeline__marker--accent"><i class="ae-i ae-i-tag" aria-hidden="true"></i></span>
    <div class="ae-timeline__body">
      <div class="ae-timeline__head"><span class="ae-timeline__title">Released v0.14.0 of atemlib</span><time class="ae-timeline__time" datetime="2026-12-13T14:32">Today, 14:32</time></div>
      <p class="ae-timeline__text">Adds ATEM Mini Extreme ISO macros and fixes a reconnect loop.</p>
    </div>
  </li>
  <li>
    <span class="ae-timeline__marker ae-timeline__marker--success"><i class="ae-i ae-i-rocket" aria-hidden="true"></i></span>
    <div class="ae-timeline__body">
      <div class="ae-timeline__head"><span class="ae-timeline__title">Deployed aperture 2.4.1</span><time class="ae-timeline__time" datetime="2026-12-13T11:05">Today, 11:05</time></div>
      <p class="ae-timeline__text">Took 48 seconds. No sessions dropped.</p>
    </div>
  </li>
  <li>
    <span class="ae-timeline__marker ae-timeline__marker--danger"><i class="ae-i ae-i-alert-triangle" aria-hidden="true"></i></span>
    <div class="ae-timeline__body">
      <div class="ae-timeline__head"><span class="ae-timeline__title">Build failed for php-base-images</span><time class="ae-timeline__time" datetime="2026-12-12T03:12">Yesterday, 03:12</time></div>
      <p class="ae-timeline__text">Pinned to the previous build.</p>
    </div>
  </li>
</ol>`;

const timelineVue = `<AeTimeline label="Recent activity">
  <AeTimelineItem title="Released v0.14.0 of atemlib" time="Today, 14:32" datetime="2026-12-13T14:32" icon="tag" tone="info" description="Adds ATEM Mini Extreme ISO macros and fixes a reconnect loop." />
  <AeTimelineItem title="Deployed aperture 2.4.1" time="Today, 11:05" datetime="2026-12-13T11:05" icon="rocket" tone="success" description="Took 48 seconds. No sessions dropped." />
  <AeTimelineItem title="Build failed for php-base-images" time="Yesterday, 03:12" datetime="2026-12-12T03:12" icon="alert-triangle" tone="danger" description="Pinned to the previous build." />
</AeTimeline>`;

const propsApi: ApiPropRow[] = [
  {
    name: "AeList: flush / label",
    type: "boolean / string",
    default: "false",
    description: "Removes outer border/radius for flush card placement and sets aria-label.",
  },
  {
    name: "AeListItem: title / meta / icon / to / href / current / tall / chevron",
    type: "string / AeIconName / boolean",
    description:
      "Renders a static row, button, or router link with 2px cyan aria-current indicator.",
  },
  {
    name: "AeDescriptionList: items / cols / termWidth",
    type: "AeDescriptionItem[] / boolean / string",
    description: "Stacked or two-column semantic <dl> with customisable --ae-dl-term width.",
  },
  {
    name: "AeStat: label / value / unit / delta / trendDirection / trendTone / trendContext",
    type: "string | number",
    description:
      "Display 800 30px tabular numeral with directional arrow, screen-reader prefix, and good/bad/neutral tone.",
  },
  {
    name: "AeTimelineItem: title / time / datetime / icon / tone / description",
    type: "string / AeIconName / AeTimelineTone",
    description: "Vertical activity entry with 28px outlined marker and 1px connecting rail.",
  },
  {
    name: "AeListItem: note slot",
    type: "slot",
    default: "-",
    description: "A second meta line.",
  },
];

const slotsApi: ApiSlotRow[] = [
  {
    name: "AeListItem: lead / default / title / meta / trail",
    description: "Customises leading avatar/icon, body copy, and trailing values or badges.",
  },
  {
    name: "AeDescriptionList: term / description / description-<key>",
    description: "Customises individual terms or values while preserving semantic <dt>/<dd>.",
  },
  {
    name: "AeStat: label / value / trend",
    description: "Overrides default stat label, figure, or trend line.",
  },
  {
    name: "AeTimelineItem: marker / title / time / default",
    description: "Customises the icon marker, heading, timestamp, or rich body.",
  },
];

const classesApi: ApiClassRow[] = [
  {
    className:
      ".ae-list / --flush / __item / __item--tall / __lead / __body / __title / __meta / __trail",
    description: "Bordered or flush list group rows with 2px cyan current edge.",
  },
  {
    className: ".ae-dl / --cols",
    description: "Semantic description list, stacking cleanly under 480px.",
  },
  {
    className: ".ae-stats / .ae-stat / __label / __value / __unit / __trend / __delta",
    description: "Open stat strip using Display 800 30px --ae-text-stat tabular figures.",
  },
  {
    className: ".ae-timeline / __marker / __body / __head / __title / __time / __text",
    description: "Vertical event feed with 1px rail and tone-tinted marker icons.",
  },
];
</script>

<template>
  <ComponentDocFrame
    title="Lists, description lists, stats, and timeline"
    description="Structured list groups, semantic description lists, open Display 800 stat strips, and vertical event timelines."
    package-path="@applied-entropy/styles · @applied-entropy/vue"
    :props-api="propsApi"
    :slots-api="slotsApi"
    :classes-api="classesApi"
  >
    <DemoStage
      title="List groups"
      description="Use lists when each row represents one object with a name, meta line, and trailing value or chevron. Current rows take a 2px cyan edge."
      :native-html="listNative"
      :vue-code="listVue"
    >
      <template #vue>
        <AeList label="Projects (Vue)">
          <AeListItem
            title="lancache"
            meta="LAN game-download cache"
            icon="server"
            href="#/components/lists-stats-timeline"
            current
            chevron
          />
          <AeListItem
            title="atemlib"
            meta="ATEM switcher library"
            icon="broadcast"
            href="#/components/lists-stats-timeline"
            chevron
          />
          <AeListItem title="Priya N" meta="Cache wrangler" tall>
            <template #lead>
              <AeAvatar name="Priya N" />
            </template>
            <template #trail>
              <AeBadge tone="success">On site</AeBadge>
            </template>
          </AeListItem>
        </AeList>
      </template>
    </DemoStage>

    <DemoStage
      title="Description lists"
      description="Two-column layout aligns labels left and values right, collapsing to a single stack on narrow viewports."
      :native-html="dlNative"
      :vue-code="dlVue"
    >
      <template #vue>
        <AeDescriptionList cols :items="nodeFacts">
          <template #description-image>
            <code>lancachenet/monolithic:latest</code>
          </template>
          <template #description-status>
            <AeStatus status="online" />
          </template>
        </AeDescriptionList>
      </template>
    </DemoStage>

    <DemoStage
      title="Stats"
      description="Open page strip with Display 800 30px tabular figures, separated by 1px dividers. Trend arrows pair direction with hidden text."
      :native-html="statsNative"
      :vue-code="statsVue"
      stacked
    >
      <template #vue>
        <AeStats label="Cache metrics (Vue)">
          <AeStat
            label="Cache hit rate"
            :value="87"
            unit="%"
            delta="4.2 pts"
            trend-direction="up"
            trend-tone="good"
            trend-context="vs Brum Bash 7"
          />
          <AeStat
            label="Upstream traffic"
            :value="148"
            unit="GB"
            delta="31%"
            trend-direction="down"
            trend-tone="good"
            trend-context="vs Brum Bash 7"
          />
          <AeStat
            label="Failed requests"
            :value="37"
            delta="12"
            trend-direction="up"
            trend-tone="bad"
            trend-context="in the last hour"
          />
        </AeStats>
      </template>
    </DemoStage>

    <DemoStage
      title="Timeline"
      description="Activity feed connected by a 1px vertical rail. Marker icon tones reflect outcome."
      :native-html="timelineNative"
      :vue-code="timelineVue"
    >
      <template #vue>
        <AeTimeline label="Recent activity (Vue)">
          <AeTimelineItem
            title="Released v0.14.0 of atemlib"
            time="Today, 14:32"
            datetime="2026-12-13T14:32"
            icon="tag"
            tone="info"
            description="Adds ATEM Mini Extreme ISO macros and fixes a reconnect loop."
          />
          <AeTimelineItem
            title="Deployed aperture 2.4.1"
            time="Today, 11:05"
            datetime="2026-12-13T11:05"
            icon="rocket"
            tone="success"
            description="Took 48 seconds. No sessions dropped."
          />
          <AeTimelineItem
            title="Build failed for php-base-images"
            time="Yesterday, 03:12"
            datetime="2026-12-12T03:12"
            icon="alert-triangle"
            tone="danger"
            description="Pinned to the previous build."
          />
        </AeTimeline>
      </template>
    </DemoStage>
  </ComponentDocFrame>
</template>
