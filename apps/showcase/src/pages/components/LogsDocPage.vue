<script setup lang="ts">
import "@applied-entropy/styles/logs";
import type { AeAuditEntry, AeBuildStep, AeLogEntry } from "@applied-entropy/core/logs";
import { AeAuditLog, AeBuildLog, AeLogViewer } from "@applied-entropy/vue/logs";
import { initLogs, type AeLogsInitHandle } from "@applied-entropy/web/logs";
import { onBeforeUnmount } from "vue";
import ComponentDocFrame from "../../components/ComponentDocFrame.vue";
import DemoStage from "../../components/DemoStage.vue";
import type {
  ApiAttributeRow,
  ApiClassRow,
  ApiEventRow,
  ApiPropRow,
} from "../../components/apiTypes.js";

const nativeHandles: AeLogsInitHandle[] = [];

function handleNativeReady(host: HTMLElement): void {
  nativeHandles.push(initLogs(host));
}

onBeforeUnmount(() => {
  while (nativeHandles.length > 0) {
    nativeHandles.pop()?.destroy();
  }
});

const logEntries: AeLogEntry[] = [
  {
    lineNumber: 1,
    timestamp: "14:02:03.118",
    level: "info",
    source: "lancache",
    message: "cache hit steam/depot/730/chunk/9f2c1a  612 KB  0.8 ms",
  },
  {
    lineNumber: 2,
    timestamp: "14:02:04.077",
    level: "debug",
    source: "aperture",
    message: "scheduler tick: 3 jobs due, 0 running",
  },
  {
    lineNumber: 3,
    timestamp: "14:02:05.214",
    level: "warn",
    source: "lancache",
    message: "cache miss steam/depot/2807960/chunk/0c91de, fetching upstream",
  },
  {
    lineNumber: 4,
    timestamp: "14:02:06.331",
    level: "info",
    source: "harmonic",
    message: "job 4821 started: transcode set-0412.flac -> opus 128k",
  },
  {
    lineNumber: 5,
    timestamp: "14:02:08.126",
    level: "warn",
    source: "aperture",
    message: "disk usage on cache-02 at 87% (threshold 85%)",
  },
  {
    lineNumber: 6,
    timestamp: "14:02:10.004",
    level: "error",
    source: "lancache",
    message: "upstream timeout after 10000 ms: lancache-dl.example.net (attempt 1 of 3)",
  },
  {
    lineNumber: 7,
    timestamp: "14:02:14.017",
    level: "error",
    source: "harmonic",
    message: "job 4819 failed: ffmpeg exited with status 1: moov atom not found",
  },
  {
    lineNumber: 8,
    timestamp: "14:02:16.912",
    level: "debug",
    source: "aperture",
    message: "poll cr2: 6 sessions established, 0 flapping",
  },
];

const compactEntries: AeLogEntry[] = logEntries.slice(0, 5);

const auditEntries: AeAuditEntry[] = [
  {
    id: "a1",
    timestamp: "13 Dec, 14:02",
    actor: "mintopia",
    action: "Changed role to Admin",
    target: "user harmonic-ci",
    ipAddress: "203.0.113.24",
    outcome: "Succeeded",
    outcomeTone: "success",
    category: "Configuration",
  },
  {
    id: "a2",
    timestamp: "13 Dec, 13:48",
    actor: "harmonic-ci",
    action: "Pushed container image",
    target: "php-base-images:8.4-fpm",
    ipAddress: "198.51.100.17",
    outcome: "Succeeded",
    outcomeTone: "success",
    category: "Deployments",
  },
  {
    id: "a3",
    timestamp: "13 Dec, 11:09",
    actor: "unknown",
    action: "Failed sign-in",
    target: "aperture-prod",
    ipAddress: "192.0.2.88",
    outcome: "Denied",
    outcomeTone: "danger",
    category: "Sign-ins",
  },
  {
    id: "a4",
    timestamp: "12 Dec, 19:40",
    actor: "mintopia",
    action: "Deleted cache node",
    target: "cache-03.lan",
    ipAddress: "2001:db8:204::24",
    outcome: "Needs review",
    outcomeTone: "warning",
    category: "Configuration",
  },
];

const auditCategories = ["Configuration", "Deployments", "Sign-ins"];

const buildSteps: AeBuildStep[] = [
  {
    id: "checkout",
    name: "Checkout",
    status: "passed",
    durationMs: 2000,
    lines: [
      { text: "$ git fetch --depth 1 origin 3f9c1ab", type: "cmd" },
      { text: "From github.com:applied-chaos/php-base-images", type: "dim" },
      { text: "HEAD is now at 3f9c1ab Bump PHP to 8.4.2", type: "ok" },
    ],
  },
  {
    id: "build",
    name: "Build php:8.4-fpm-alpine (amd64, arm64)",
    status: "running",
    durationMs: 108_000,
    lines: [
      {
        text: "$ docker buildx build --platform linux/amd64,linux/arm64 -t php-base:8.4 .",
        type: "cmd",
      },
      { text: "#9 WARN: emulated arm64 build is slower than native", type: "warn" },
      { text: "exporting to image...", type: "dim" },
    ],
  },
  {
    id: "scan",
    name: "Scan image (trivy)",
    status: "failed",
    durationMs: 31_000,
    lines: [
      {
        text: "$ trivy image --severity HIGH,CRITICAL --exit-code 1 php-base:8.4-fpm-alpine",
        type: "cmd",
      },
      { text: "Total: 1 (HIGH: 1, CRITICAL: 0)", type: "dim" },
      { text: "libxml2 2.13.4-r2  CVE-2026-1182  HIGH  fixed in 2.13.4-r3", type: "err" },
      { text: "Error: process exited with code 1", type: "err" },
    ],
  },
  {
    id: "push",
    name: "Push to registry",
    status: "skipped",
  },
];

const logViewerNative = `<div class="ae-log-viewer" data-ae-log-viewer style="--ae-log-height:240px" role="region" aria-label="Native log viewer">
  <div class="ae-log-viewer__bar">
    <div class="ae-log-viewer__filters" role="group" aria-label="Levels">
      <button class="ae-log-viewer__chip" type="button" data-ae-log-level="debug" aria-pressed="true">Debug</button>
      <button class="ae-log-viewer__chip" type="button" data-ae-log-level="info" aria-pressed="true">Info</button>
      <button class="ae-log-viewer__chip" type="button" data-ae-log-level="warn" aria-pressed="true">Warn</button>
      <button class="ae-log-viewer__chip" type="button" data-ae-log-level="error" aria-pressed="true">Error</button>
    </div>
    <span class="ae-log-viewer__count" data-ae-log-count aria-live="polite">8 / 8</span>
    <input class="ae-input ae-input--sm ae-log-viewer__search" type="search" placeholder="Search logs" aria-label="Search logs" data-ae-log-search>
    <div class="ae-log-viewer__tools">
      <button class="ae-btn ae-btn--ghost ae-btn--sm" type="button" aria-pressed="false" data-ae-log-wrap>Wrap</button>
      <button class="ae-btn ae-btn--ghost ae-btn--sm" type="button" aria-pressed="true" data-ae-log-follow><i class="ae-i ae-i-arrow-down" aria-hidden="true"></i>Follow</button>
    </div>
  </div>
  <div class="ae-log-viewer__body" tabindex="0" role="log" aria-label="Log lines">
    <div class="ae-log-viewer__line" data-level="info" data-n="1"><span class="ae-log-viewer__time">14:02:03.118</span><span class="ae-log-viewer__level">info</span><span class="ae-log-viewer__src">lancache</span><span class="ae-log-viewer__msg">cache hit steam/depot/730/chunk/9f2c1a  612 KB  0.8 ms</span></div>
    <div class="ae-log-viewer__line" data-level="debug" data-n="2"><span class="ae-log-viewer__time">14:02:04.077</span><span class="ae-log-viewer__level">debug</span><span class="ae-log-viewer__src">aperture</span><span class="ae-log-viewer__msg">scheduler tick: 3 jobs due, 0 running</span></div>
    <div class="ae-log-viewer__line" data-level="warn" data-n="3"><span class="ae-log-viewer__time">14:02:05.214</span><span class="ae-log-viewer__level">warn</span><span class="ae-log-viewer__src">lancache</span><span class="ae-log-viewer__msg">cache miss steam/depot/2807960/chunk/0c91de, fetching upstream</span></div>
    <div class="ae-log-viewer__line" data-level="info" data-n="4"><span class="ae-log-viewer__time">14:02:06.331</span><span class="ae-log-viewer__level">info</span><span class="ae-log-viewer__src">harmonic</span><span class="ae-log-viewer__msg">job 4821 started: transcode set-0412.flac -&gt; opus 128k</span></div>
    <div class="ae-log-viewer__line" data-level="warn" data-n="5"><span class="ae-log-viewer__time">14:02:08.126</span><span class="ae-log-viewer__level">warn</span><span class="ae-log-viewer__src">aperture</span><span class="ae-log-viewer__msg">disk usage on cache-02 at 87% (threshold 85%)</span></div>
    <div class="ae-log-viewer__line" data-level="error" data-n="6"><span class="ae-log-viewer__time">14:02:10.004</span><span class="ae-log-viewer__level">error</span><span class="ae-log-viewer__src">lancache</span><span class="ae-log-viewer__msg">upstream timeout after 10000 ms: lancache-dl.example.net (attempt 1 of 3)</span></div>
    <div class="ae-log-viewer__line" data-level="error" data-n="7"><span class="ae-log-viewer__time">14:02:14.017</span><span class="ae-log-viewer__level">error</span><span class="ae-log-viewer__src">harmonic</span><span class="ae-log-viewer__msg">job 4819 failed: ffmpeg exited with status 1: moov atom not found</span></div>
    <div class="ae-log-viewer__line" data-level="debug" data-n="8"><span class="ae-log-viewer__time">14:02:16.912</span><span class="ae-log-viewer__level">debug</span><span class="ae-log-viewer__src">aperture</span><span class="ae-log-viewer__msg">poll cr2: 6 sessions established, 0 flapping</span></div>
  </div>
  <button class="ae-log-viewer__new" type="button" data-ae-log-new hidden><i class="ae-i ae-i-arrow-down" aria-hidden="true"></i>New lines</button>
</div>`;

const logViewerVue = `import "@applied-entropy/styles/logs";
import { AeLogViewer } from "@applied-entropy/vue/logs";

<AeLogViewer :entries="logEntries" height="240px" />`;

const compactNative = `<div class="ae-card ae-card--flush">
  <div class="ae-card__header">
    <div>
      <h3 class="ae-card__title">aperture-worker</h3>
      <p class="ae-card__subtitle">Live output</p>
    </div>
    <div class="ae-card__actions">
      <span class="ae-status ae-status--online">Streaming</span>
    </div>
  </div>
  <div class="ae-log-viewer ae-log-viewer--compact" data-ae-log-viewer role="region" aria-label="Native compact log">
    <div class="ae-log-viewer__body" tabindex="0" role="log" aria-label="Log lines">
      <div class="ae-log-viewer__line" data-level="info" data-n="1"><span class="ae-log-viewer__time">14:02:03.118</span><span class="ae-log-viewer__level">info</span><span class="ae-log-viewer__src">lancache</span><span class="ae-log-viewer__msg">cache hit steam/depot/730/chunk/9f2c1a  612 KB  0.8 ms</span></div>
      <div class="ae-log-viewer__line" data-level="debug" data-n="2"><span class="ae-log-viewer__time">14:02:04.077</span><span class="ae-log-viewer__level">debug</span><span class="ae-log-viewer__src">aperture</span><span class="ae-log-viewer__msg">scheduler tick: 3 jobs due, 0 running</span></div>
      <div class="ae-log-viewer__line" data-level="warn" data-n="3"><span class="ae-log-viewer__time">14:02:05.214</span><span class="ae-log-viewer__level">warn</span><span class="ae-log-viewer__src">lancache</span><span class="ae-log-viewer__msg">cache miss steam/depot/2807960/chunk/0c91de, fetching upstream</span></div>
      <div class="ae-log-viewer__line" data-level="info" data-n="4"><span class="ae-log-viewer__time">14:02:06.331</span><span class="ae-log-viewer__level">info</span><span class="ae-log-viewer__src">harmonic</span><span class="ae-log-viewer__msg">job 4821 started: transcode set-0412.flac -&gt; opus 128k</span></div>
      <div class="ae-log-viewer__line" data-level="warn" data-n="5"><span class="ae-log-viewer__time">14:02:08.126</span><span class="ae-log-viewer__level">warn</span><span class="ae-log-viewer__src">aperture</span><span class="ae-log-viewer__msg">disk usage on cache-02 at 87% (threshold 85%)</span></div>
    </div>
    <button class="ae-log-viewer__new" type="button" data-ae-log-new hidden><i class="ae-i ae-i-arrow-down" aria-hidden="true"></i>New lines</button>
  </div>
</div>`;

const compactVue = `<div class="ae-card ae-card--flush">
  <div class="ae-card__header">
    <div>
      <h3 class="ae-card__title">aperture-worker</h3>
      <p class="ae-card__subtitle">Live output</p>
    </div>
    <div class="ae-card__actions">
      <span class="ae-status ae-status--online">Streaming</span>
    </div>
  </div>
  <AeLogViewer :entries="compactEntries" compact label="aperture-worker output" />
</div>`;

const auditNative = `<div class="ae-card ae-card--flush ae-audit-log" data-ae-audit-log>
  <div class="ae-card__header">
    <div>
      <h3 class="ae-card__title">Audit log</h3>
      <p class="ae-card__subtitle">Who did what, when, and from where</p>
    </div>
    <div class="ae-card__actions">
      <label class="ae-visually-hidden" for="native-audit-cat">Category</label>
      <select class="ae-select ae-input--sm" id="native-audit-cat" data-ae-audit-category style="width:auto">
        <option value="">All actions</option>
        <option value="Configuration">Configuration</option>
        <option value="Deployments">Deployments</option>
        <option value="Sign-ins">Sign-ins</option>
      </select>
      <input class="ae-input ae-input--sm" type="search" placeholder="Filter audit log" aria-label="Filter audit log" data-ae-audit-search>
    </div>
  </div>
  <div class="ae-card__body">
    <div class="ae-audit-log__wrap" role="region" aria-label="Native audit log" tabindex="0">
      <table class="ae-audit-log__table">
        <thead>
          <tr>
            <th scope="col">When</th>
            <th scope="col">Who</th>
            <th scope="col">Action</th>
            <th scope="col">Target</th>
            <th scope="col">IP address</th>
            <th scope="col">Result</th>
          </tr>
        </thead>
        <tbody>
          <tr data-category="Configuration">
            <td class="ae-audit-log__when">13 Dec, 14:02</td>
            <td><span class="ae-audit-log__who">mintopia</span></td>
            <td class="ae-audit-log__action">Changed role to Admin</td>
            <td class="ae-audit-log__target">user harmonic-ci</td>
            <td class="ae-audit-log__ip">203.0.113.24</td>
            <td><span class="ae-badge ae-badge--success">Succeeded</span></td>
          </tr>
          <tr data-category="Deployments">
            <td class="ae-audit-log__when">13 Dec, 13:48</td>
            <td><span class="ae-audit-log__who">harmonic-ci</span></td>
            <td class="ae-audit-log__action">Pushed container image</td>
            <td class="ae-audit-log__target">php-base-images:8.4-fpm</td>
            <td class="ae-audit-log__ip">198.51.100.17</td>
            <td><span class="ae-badge ae-badge--success">Succeeded</span></td>
          </tr>
          <tr data-category="Sign-ins">
            <td class="ae-audit-log__when">13 Dec, 11:09</td>
            <td><span class="ae-audit-log__who">unknown</span></td>
            <td class="ae-audit-log__action">Failed sign-in</td>
            <td class="ae-audit-log__target">aperture-prod</td>
            <td class="ae-audit-log__ip">192.0.2.88</td>
            <td><span class="ae-badge ae-badge--danger">Denied</span></td>
          </tr>
          <tr data-category="Configuration">
            <td class="ae-audit-log__when">12 Dec, 19:40</td>
            <td><span class="ae-audit-log__who">mintopia</span></td>
            <td class="ae-audit-log__action">Deleted cache node</td>
            <td class="ae-audit-log__target">cache-03.lan</td>
            <td class="ae-audit-log__ip">2001:db8:204::24</td>
            <td><span class="ae-badge ae-badge--warning">Needs review</span></td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</div>`;

const auditVue = `import { AeAuditLog } from "@applied-entropy/vue/logs";

<AeAuditLog
  :entries="auditEntries"
  title="Audit log"
  subtitle="Who did what, when, and from where"
  :categories="['Configuration', 'Deployments', 'Sign-ins']"
  searchable
/>`;

const buildNative = `<div class="ae-build-log" data-ae-build-log role="region" aria-label="Native build output">
  <div class="ae-build-log__head">
    <h3 class="ae-build-log__title">php-base-images <span class="ae-build-log__subtitle">/ build 8.4-fpm-alpine</span></h3>
    <span class="ae-badge ae-badge--danger">Failed</span>
    <div class="ae-build-log__meta"><span>main</span><code>3f9c1ab</code><span>2m 21s</span><span>13 Dec, 14:01</span></div>
    <div class="ae-build-log__actions">
      <button class="ae-btn ae-btn--ghost ae-btn--sm" type="button" data-ae-build-expand-all>Expand all</button>
      <button class="ae-btn ae-btn--ghost ae-btn--sm" type="button" data-ae-build-collapse-all>Collapse all</button>
    </div>
  </div>
  <details class="ae-build-log__step" data-status="passed">
    <summary class="ae-build-log__summary">
      <i class="ae-i ae-i-chevron-right ae-build-log__chev" aria-hidden="true"></i>
      <i class="ae-i ae-i-circle-check ae-build-log__state" aria-hidden="true"></i>
      <span class="ae-build-log__name">Checkout</span>
      <span class="ae-badge ae-badge--success ae-build-log__badge">Passed</span>
      <span class="ae-build-log__time">2s</span>
    </summary>
    <div class="ae-build-log__out" role="log" tabindex="0">
      <span class="ae-build-log__line" data-type="cmd">$ git fetch --depth 1 origin 3f9c1ab</span>
      <span class="ae-build-log__line" data-type="dim">From github.com:applied-chaos/php-base-images</span>
      <span class="ae-build-log__line" data-type="ok">HEAD is now at 3f9c1ab Bump PHP to 8.4.2</span>
    </div>
  </details>
  <details class="ae-build-log__step" data-status="running">
    <summary class="ae-build-log__summary">
      <i class="ae-i ae-i-chevron-right ae-build-log__chev" aria-hidden="true"></i>
      <span class="ae-build-log__spin" aria-hidden="true"></span>
      <span class="ae-build-log__name">Build php:8.4-fpm-alpine (amd64, arm64)</span>
      <span class="ae-badge ae-badge--info ae-build-log__badge">Running</span>
      <span class="ae-build-log__time">1m 48s</span>
    </summary>
    <div class="ae-build-log__out" role="log" tabindex="0">
      <span class="ae-build-log__line" data-type="cmd">$ docker buildx build --platform linux/amd64,linux/arm64 -t php-base:8.4 .</span>
      <span class="ae-build-log__line" data-type="warn">#9 WARN: emulated arm64 build is slower than native</span>
      <span class="ae-build-log__line" data-type="dim">exporting to image...</span>
    </div>
  </details>
  <details class="ae-build-log__step" data-status="failed">
    <summary class="ae-build-log__summary">
      <i class="ae-i ae-i-chevron-right ae-build-log__chev" aria-hidden="true"></i>
      <i class="ae-i ae-i-circle-x ae-build-log__state" aria-hidden="true"></i>
      <span class="ae-build-log__name">Scan image (trivy)</span>
      <span class="ae-badge ae-badge--danger ae-build-log__badge">Failed</span>
      <span class="ae-build-log__time">31s</span>
    </summary>
    <div class="ae-build-log__out" role="log" tabindex="0">
      <span class="ae-build-log__line" data-type="cmd">$ trivy image --severity HIGH,CRITICAL --exit-code 1 php-base:8.4-fpm-alpine</span>
      <span class="ae-build-log__line" data-type="dim">Total: 1 (HIGH: 1, CRITICAL: 0)</span>
      <span class="ae-build-log__line" data-type="err">libxml2 2.13.4-r2  CVE-2026-1182  HIGH  fixed in 2.13.4-r3</span>
      <span class="ae-build-log__line" data-type="err">Error: process exited with code 1</span>
    </div>
  </details>
  <details class="ae-build-log__step" data-status="skipped">
    <summary class="ae-build-log__summary">
      <i class="ae-i ae-i-chevron-right ae-build-log__chev" aria-hidden="true"></i>
      <i class="ae-i ae-i-minus ae-build-log__state" aria-hidden="true"></i>
      <span class="ae-build-log__name">Push to registry</span>
      <span class="ae-badge ae-build-log__badge">Skipped</span>
      <span class="ae-build-log__time">skipped</span>
    </summary>
  </details>
</div>`;

const buildVue = `import { AeBuildLog } from "@applied-entropy/vue/logs";

<AeBuildLog
  title="php-base-images"
  subtitle="/ build 8.4-fpm-alpine"
  status="failed"
  branch="main"
  commit="3f9c1ab"
  timestamp="13 Dec, 14:01"
  :steps="buildSteps"
  show-controls
/>`;

const propsApi: ApiPropRow[] = [
  {
    name: "entries (AeLogViewer)",
    type: "readonly AeLogEntry[]",
    description:
      "Structured log lines with level, timestamp, source, message, and optional lineNumber.",
  },
  {
    name: "compact / height / showLineNumbers / showTimestamps / showSource (AeLogViewer)",
    type: "boolean | string",
    default: "compact=false",
    description: "Switches between full toolbar mode and compact 3-column dashboard mode.",
  },
  {
    name: "v-model:query / v-model:activeLevels / v-model:wrap / v-model:follow (AeLogViewer)",
    type: "string | AeLogLevel[] | boolean",
    description:
      "Two-way bindings for search filtering, active severity chips, line wrapping, and tail follow.",
  },
  {
    name: "entries / title / subtitle / categories / searchable / showMetadata (AeAuditLog)",
    type: "readonly AeAuditEntry[] | string | boolean",
    description:
      "Structured audit activity table with optional category select, search filter, and metadata.",
  },
  {
    name: "title / subtitle / status / branch / commit / steps / autoExpandFailed / showControls (AeBuildLog)",
    type: "string | AeBuildStatus | readonly AeBuildStep[] | boolean",
    default: "autoExpandFailed=true",
    description:
      "Collapsible CI step log with status badges, formatted timing, and automatic failed-step expansion.",
  },
];

const eventsApi: ApiEventRow[] = [
  {
    name: "update:query / update:activeLevels / update:wrap / update:follow (AeLogViewer)",
    payload: "string | AeLogLevel[] | boolean",
    description: "Emitted when toolbar controls or scroll position change viewer state.",
  },
  {
    name: "update:category / update:query (AeAuditLog)",
    payload: "string",
    description: "Emitted when the audit category dropdown or search input changes.",
  },
  {
    name: "toggle (AeBuildLog)",
    payload: "{ id: string; open: boolean }",
    description: "Emitted whenever a build step disclosure opens or closes.",
  },
];

const attributesApi: ApiAttributeRow[] = [
  {
    attribute: "data-ae-log-viewer",
    description:
      "Initialised by initLogs(root) or createLogViewer(el) for level chips, search, wrap, and follow.",
  },
  {
    attribute: "data-ae-log-level / -search / -count / -wrap / -follow / -new",
    description:
      "Declarative hooks inside .ae-log-viewer for chips, search, match count, toggles, and new-lines pill.",
  },
  {
    attribute: "data-ae-audit-log / -category / -search",
    description:
      "Initialised by initLogs(root) or createAuditLog(el) to filter table rows by category and query.",
  },
  {
    attribute: "data-ae-build-log / -expand-all / -collapse-all / -expand-failed",
    description:
      "Initialised by initLogs(root) or createBuildLog(el) with automatic failed-step expansion.",
  },
];

const classesApi: ApiClassRow[] = [
  {
    className: ".ae-log-viewer / --compact / --no-numbers / --no-time / --no-source",
    description:
      "Always-dark terminal log panel with container-query columns and Ink-on-Cyan jump pill.",
  },
  {
    className: ".ae-audit-log / __wrap / __table / __when / __who / __target / __ip",
    description:
      "Theme-aware human activity table with Red Hat Mono reserved for targets and IP addresses.",
  },
  {
    className:
      ".ae-build-log / __head / __step[data-status] / __summary / __out / __line[data-type]",
    description:
      "Always-dark CI step disclosure list with rotating chevron, status icons, badges, and mono output.",
  },
];
</script>

<template>
  <ComponentDocFrame
    title="Logs and DevOps"
    description="Tier 2 /logs specialist subpath: always-dark monospace log viewer, theme-aware audit log table, and collapsible CI build output with shared Headless Core filtering."
    package-path="@applied-entropy/styles/logs · @applied-entropy/core/logs · @applied-entropy/web/logs · @applied-entropy/vue/logs"
    :props-api="propsApi"
    :events-api="eventsApi"
    :attributes-api="attributesApi"
    :classes-api="classesApi"
  >
    <DemoStage
      title="Log viewer"
      description="Always-dark terminal panel with severity level chips (debug, info, warn, error), case-insensitive search with highlight, match count, line wrapping, and follow mode."
      stacked
      :native-html="logViewerNative"
      :vue-code="logViewerVue"
      @native-ready="handleNativeReady"
    >
      <template #vue>
        <AeLogViewer :entries="logEntries" height="240px" label="Vue log viewer" />
      </template>
    </DemoStage>

    <DemoStage
      title="Compact live log"
      description="Three-column dashboard stream (timestamp, severity dot, message) sitting flush inside a card header."
      stacked
      :native-html="compactNative"
      :vue-code="compactVue"
      @native-ready="handleNativeReady"
    >
      <template #vue>
        <div class="ae-card ae-card--flush">
          <div class="ae-card__header">
            <div>
              <h3 class="ae-card__title">aperture-worker</h3>
              <p class="ae-card__subtitle">Live output</p>
            </div>
            <div class="ae-card__actions">
              <span class="ae-status ae-status--online">Streaming</span>
            </div>
          </div>
          <AeLogViewer :entries="compactEntries" compact label="Vue compact log" />
        </div>
      </template>
    </DemoStage>

    <DemoStage
      title="Audit log"
      description="Structured human activity table following the active page theme. Targets and IP addresses use Red Hat Mono; results pair colour with explicit badge text."
      stacked
      :native-html="auditNative"
      :vue-code="auditVue"
      @native-ready="handleNativeReady"
    >
      <template #vue>
        <AeAuditLog
          :entries="auditEntries"
          title="Audit log"
          subtitle="Who did what, when, and from where"
          label="Vue audit log"
          :categories="auditCategories"
          searchable
        />
      </template>
    </DemoStage>

    <DemoStage
      title="Build output"
      description="Collapsible step disclosures with status badges (pending, running, passed, failed, skipped), formatted durations, and automatic expansion of failed steps."
      stacked
      :native-html="buildNative"
      :vue-code="buildVue"
      @native-ready="handleNativeReady"
    >
      <template #vue>
        <AeBuildLog
          title="php-base-images"
          subtitle="/ build 8.4-fpm-alpine"
          status="failed"
          branch="main"
          commit="3f9c1ab"
          timestamp="13 Dec, 14:01"
          label="Vue build output"
          :steps="buildSteps"
          show-controls
        />
      </template>
    </DemoStage>
  </ComponentDocFrame>
</template>
