<script setup lang="ts">
import "@applied-entropy/styles/diagram";
import { AeDiagram, type AeDiagramProps } from "@applied-entropy/vue/diagram";
import { initDiagrams } from "@applied-entropy/web/diagram";
import type { AeHandle } from "@applied-entropy/core";
import { onBeforeUnmount } from "vue";
import ComponentDocFrame from "../../components/ComponentDocFrame.vue";
import DemoStage from "../../components/DemoStage.vue";
import type {
  ApiAttributeRow,
  ApiClassRow,
  ApiEventRow,
  ApiPropRow,
} from "../../components/apiTypes.js";

const handles = new Map<string, AeHandle>();

function mountNative(key: string, host: HTMLElement): void {
  handles.get(key)?.destroy();
  handles.set(key, initDiagrams(host));
}

onBeforeUnmount(() => {
  handles.forEach((h) => h.destroy());
  handles.clear();
});

const SCRIPT_END = "</" + "script>";

const networkJson = `{
  "groups": [{ "id": "vnet", "label": "apps", "sub": "VXLAN 4012" }],
  "nodes": [
    { "id": "internet", "label": "Internet", "icon": "world" },
    { "id": "route", "label": "Edge proxy route", "sub": "cloud.example.net", "icon": "link", "href": "#route" },
    { "id": "addr", "label": "Public address", "sub": "203.0.113.24", "icon": "point", "href": "#addr" },
    { "id": "gw", "label": "Gateway", "sub": "10.40.12.1", "icon": "router", "group": "vnet", "status": "online" },
    { "id": "web1", "label": "web-1", "sub": "VM · 10.40.12.11", "icon": "server", "group": "vnet", "status": "online", "href": "#web-1" },
    { "id": "web2", "label": "web-2", "sub": "VM · 10.40.12.12", "icon": "server", "group": "vnet", "status": "degraded", "href": "#web-2" },
    { "id": "endpoint", "label": "Service endpoint", "sub": "postgres:5432", "icon": "api", "group": "vnet" },
    { "id": "db", "label": "postgres-main", "sub": "Database", "icon": "database", "status": "online", "badge": { "tone": "warning", "text": "dump due" }, "href": "#db" }
  ],
  "edges": [
    { "from": "internet", "to": "route", "label": "HTTPS" },
    { "from": "internet", "to": "addr", "label": "WireGuard" },
    { "from": "route", "to": "gw" },
    { "from": "addr", "to": "gw", "label": "NAT" },
    { "from": "gw", "to": "web1" },
    { "from": "gw", "to": "web2", "tone": "warning" },
    { "from": "web1", "to": "endpoint" },
    { "from": "web2", "to": "endpoint", "dashed": true },
    { "from": "endpoint", "to": "db", "label": "5432/tcp" }
  ]
}`;

const dependenciesJson = `{
  "groups": [{ "id": "volumes", "label": "Volumes" }],
  "nodes": [
    { "id": "stack", "label": "nextcloud", "sub": "Stack", "icon": "package", "emphasis": "current" },
    { "id": "host", "label": "docker-1", "sub": "Docker host", "icon": "box", "status": "online", "href": "#host" },
    { "id": "vm", "label": "docker-1", "sub": "VM · 4 vCPU", "icon": "server", "status": "online", "href": "#vm" },
    { "id": "data", "label": "nextcloud-data", "sub": "200 GiB", "icon": "disc", "group": "volumes", "badge": { "tone": "warning", "text": "92%" } },
    { "id": "config", "label": "nextcloud-config", "sub": "2 GiB", "icon": "disc", "group": "volumes" },
    { "id": "nic", "label": "eth0", "sub": "Network interface", "icon": "network", "status": "online" },
    { "id": "dns", "label": "cloud.example.net", "sub": "DNS record · A", "icon": "tag", "href": "#dns" },
    { "id": "dbep", "label": "postgres:5432", "sub": "Database endpoint", "icon": "database", "status": "maintenance" }
  ],
  "edges": [
    { "from": "stack", "to": "host", "label": "deploys to" },
    { "from": "host", "to": "vm", "label": "runs on" },
    { "from": "vm", "to": "volumes", "label": "mounts" },
    { "from": "vm", "to": "nic" },
    { "from": "vm", "to": "dns", "tone": "muted" },
    { "from": "vm", "to": "dbep", "tone": "danger", "dashed": true, "label": "unreachable" }
  ]
}`;

const network: AeDiagramProps = { caption: "apps network", ...JSON.parse(networkJson) };
const dependencies: AeDiagramProps = {
  caption: "nextcloud dependencies",
  ...JSON.parse(dependenciesJson),
};

const networkHtml = `<figure class="ae-diagram" data-ae-diagram aria-labelledby="diagram-network-cap">
  <figcaption id="diagram-network-cap" class="ae-diagram__caption">apps network</figcaption>
  <script type="application/json">
${networkJson}
  ${SCRIPT_END}
</figure>`;

const dependenciesHtml = `<figure class="ae-diagram" data-ae-diagram aria-labelledby="diagram-deps-cap">
  <figcaption id="diagram-deps-cap" class="ae-diagram__caption">nextcloud dependencies</figcaption>
  <script type="application/json">
${dependenciesJson}
  ${SCRIPT_END}
</figure>`;

const networkCode = `${networkHtml}

<link rel="stylesheet" href="ae/diagram.css" />
<!-- diagram.js is self-contained (ELK bundled in): no import map needed -->
<script type="module">
  import { initDiagrams } from "./ae/diagram.js";
  initDiagrams(document);
${SCRIPT_END}`;

const networkVue = `<AeDiagram caption="apps network" :groups="groups" :nodes="nodes" :edges="edges" />`;
const dependenciesVue = `<AeDiagram
  caption="nextcloud dependencies"
  :groups="groups"
  :nodes="nodes"
  :edges="edges"
  @node-click="(node) => console.log(node.id)"
/>`;

const propsApi: ApiPropRow[] = [
  {
    name: "nodes",
    type: "{ id, label, sub?, icon?, href?, to?, status?, badge?: { tone?, text }, group?, emphasis?: 'current' }[]",
    default: "[]",
    description:
      "Fixed-size chips (216 × 56). href renders <a>, to renders the app's link component (RouterLink); otherwise a non-focusable <div>. status: online | degraded | down | maintenance | offline.",
  },
  {
    name: "groups",
    type: "{ id, label, sub?, parent? }[]",
    default: "[]",
    description: "Labelled sunken regions around their nodes; parent nests a group inside another.",
  },
  {
    name: "edges",
    type: "{ from, to, label?, tone?: 'default' | 'muted' | 'warning' | 'danger', dashed? }[]",
    default: "[]",
    description: "Orthogonal arrows between node or group ids. Unknown ids render an error state.",
  },
  {
    name: "direction",
    type: '"right" | "down"',
    default: '"right"',
    description: "Flow direction of the ELK layered layout.",
  },
  {
    name: "caption",
    type: "string",
    default: "undefined",
    description: "Visible <figcaption>; names the scroll region and the hidden connection list.",
  },
];

const eventsApi: ApiEventRow[] = [
  {
    name: "node-click",
    payload: "(node, event: MouseEvent)",
    description: "Fires when any node chip is clicked, link or not.",
  },
];

const attributesApi: ApiAttributeRow[] = [
  {
    attribute: "data-ae-diagram",
    values: "present",
    description:
      "Mount hook for initDiagrams(root); reads { direction, groups, nodes, edges } from a child <script type='application/json'>.",
  },
  {
    attribute: "data-focus / data-related",
    values: "node id / present",
    description:
      "Set on hover or focus: everything without data-related dims to 25% opacity (no transition under prefers-reduced-motion).",
  },
];

const classesApi: ApiClassRow[] = [
  { className: ".ae-diagram", description: "Figure wrapper; sizes to content." },
  {
    className: ".ae-diagram__viewport",
    description: "Keyboard-focusable horizontal scroller; text never shrinks to fit.",
  },
  { className: ".ae-diagram__group", description: "Sunken rounded region with a top-left label." },
  {
    className: ".ae-diagram__node / --current",
    description:
      "Chip with icon, bold label, muted sub line, badge and status dot; --current draws the page's own resource stronger.",
  },
  {
    className: ".ae-diagram__edge--muted / --warning / --danger / --dashed",
    description: "Edge tones from AE tokens; labels sit on the surface beneath them.",
  },
  {
    className: ".ae-diagram__skeleton",
    description:
      "Loading state while ELK lays out; empty uses .ae-empty, invalid data .ae-alert--danger.",
  },
];
</script>

<template>
  <ComponentDocFrame
    title="Diagram"
    description="Read-only node-and-edge diagrams on the Tier 2 /diagram subpath. ELK lays nodes out left to right with orthogonal edges; hovering or focusing a node keeps its neighbours at full strength. A visually hidden list repeats every connection as text for screen readers."
    package-path="@applied-entropy/{styles,core,web,vue}/diagram"
    :props-api="propsApi"
    :events-api="eventsApi"
    :attributes-api="attributesApi"
    :classes-api="classesApi"
  >
    <DemoStage
      title="Network topology"
      description="Internet traffic reaches a Gateway inside a Virtual network group through an Edge proxy route and a Public address; VMs reach a Database through a Service endpoint."
      stacked
      :native-html="networkHtml"
      :html-code="networkCode"
      :vue-code="networkVue"
      @native-ready="(el) => mountNative('network', el)"
    >
      <template #vue>
        <AeDiagram v-bind="network" />
      </template>
    </DemoStage>
    <DemoStage
      title="Dependency graph"
      description="What the nextcloud Stack depends on. The Stack is the page's own Resource, so it is drawn stronger; edges may point at a group."
      stacked
      :native-html="dependenciesHtml"
      :vue-code="dependenciesVue"
      @native-ready="(el) => mountNative('deps', el)"
    >
      <template #vue>
        <AeDiagram v-bind="dependencies" />
      </template>
    </DemoStage>
  </ComponentDocFrame>
</template>
