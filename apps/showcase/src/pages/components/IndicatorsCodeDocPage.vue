<script setup lang="ts">
import { AeCodeBlock, AeGauge, AeMeter, AeProgress, AeStatus } from "@applied-entropy/vue";
import ComponentDocFrame from "../../components/ComponentDocFrame.vue";
import DemoStage from "../../components/DemoStage.vue";
import type {
  ApiAttributeRow,
  ApiClassRow,
  ApiEventRow,
  ApiPropRow,
} from "../../components/apiTypes.js";

const statusNative = `<div class="ae-cluster">
  <span class="ae-status ae-status--online">Online</span>
  <span class="ae-status ae-status--degraded">Degraded</span>
  <span class="ae-status ae-status--down">Down</span>
  <span class="ae-status ae-status--maintenance">Maintenance</span>
  <span class="ae-status ae-status--unknown">Unknown</span>
</div>`;

const statusVue = `<div class="ae-cluster">
  <AeStatus status="online" />
  <AeStatus status="degraded" />
  <AeStatus status="down" />
  <AeStatus status="maintenance" />
  <AeStatus status="unknown" />
</div>`;

const progressMeterNative = `<div class="ae-stack">
  <div class="ae-gauge ae-gauge--linear">
    <div class="ae-gauge__head"><span class="ae-gauge__label" id="np-1">Steam prefill</span><span class="ae-gauge__value">62%</span></div>
    <progress class="ae-progress" aria-labelledby="np-1" max="100" value="62">62%</progress>
  </div>
  <div class="ae-gauge ae-gauge--linear">
    <div class="ae-gauge__head"><span class="ae-gauge__label" id="np-2">Verification</span><span class="ae-gauge__value">Complete</span></div>
    <progress class="ae-progress ae-progress--success ae-progress--lg" aria-labelledby="np-2" max="100" value="100">100%</progress>
  </div>
  <div class="ae-gauge ae-gauge--linear">
    <div class="ae-gauge__head"><span class="ae-gauge__label" id="np-3">Scanning index</span><span class="ae-gauge__value">Working</span></div>
    <progress class="ae-progress ae-progress--sm" aria-labelledby="np-3"></progress>
  </div>
  <div class="ae-gauge ae-gauge--linear">
    <div class="ae-gauge__head"><span class="ae-gauge__label" id="nm-1">cache-01 disk</span><span class="ae-gauge__value">42%</span></div>
    <meter class="ae-meter" aria-labelledby="nm-1" min="0" max="100" low="70" high="90" optimum="0" value="42">42%</meter>
  </div>
  <div class="ae-gauge ae-gauge--linear">
    <div class="ae-gauge__head"><span class="ae-gauge__label" id="nm-2">cache-02 disk</span><span class="ae-gauge__value">84%</span></div>
    <meter class="ae-meter" aria-labelledby="nm-2" min="0" max="100" low="70" high="90" optimum="0" value="84">84%</meter>
  </div>
  <div class="ae-gauge ae-gauge--linear">
    <div class="ae-gauge__head"><span class="ae-gauge__label" id="nm-3">cache-03 disk</span><span class="ae-gauge__value">95%</span></div>
    <meter class="ae-meter" aria-labelledby="nm-3" min="0" max="100" low="70" high="90" optimum="0" value="95">95%</meter>
  </div>
</div>`;

const progressMeterVue = `<AeProgress :value="62" label="Steam prefill" />
<AeProgress :value="100" tone="success" size="lg" label="Verification" />
<AeProgress size="sm" label="Scanning index" />
<AeMeter :value="42" :low="70" :high="90" :optimum="0" label="cache-01 disk" />
<AeMeter :value="84" :low="70" :high="90" :optimum="0" label="cache-02 disk" />
<AeMeter :value="95" :low="70" :high="90" :optimum="0" label="cache-03 disk" />`;

const gaugeNative = `<div class="ae-cluster">
  <div class="ae-gauge ae-gauge--success ae-gauge--sm" data-ae-gauge role="meter" aria-label="Hit rate" aria-valuemin="0" aria-valuemax="100" aria-valuenow="87">
    <div class="ae-gauge__dial">
      <svg class="ae-gauge__svg" viewBox="0 0 100 100" aria-hidden="true">
        <circle class="ae-gauge__track" cx="50" cy="50" r="46" stroke-width="8"></circle>
        <circle class="ae-gauge__arc" cx="50" cy="50" r="46" stroke-width="8"></circle>
      </svg>
      <div class="ae-gauge__readout"><span class="ae-gauge__value">87%</span></div>
    </div>
    <span class="ae-gauge__label">Hit rate</span>
  </div>
  <div class="ae-gauge ae-gauge--warning" data-ae-gauge role="meter" aria-label="CPU load" aria-valuemin="0" aria-valuemax="100" aria-valuenow="72">
    <div class="ae-gauge__dial">
      <svg class="ae-gauge__svg" viewBox="0 0 100 100" aria-hidden="true">
        <circle class="ae-gauge__track" cx="50" cy="50" r="46" stroke-width="8"></circle>
        <circle class="ae-gauge__arc" cx="50" cy="50" r="46" stroke-width="8"></circle>
      </svg>
      <div class="ae-gauge__readout"><span class="ae-gauge__value">72%</span></div>
    </div>
    <span class="ae-gauge__label">CPU load</span>
  </div>
  <div class="ae-gauge ae-gauge--danger" data-ae-gauge role="meter" aria-label="Disk used" aria-valuemin="0" aria-valuemax="100" aria-valuenow="94">
    <div class="ae-gauge__dial">
      <svg class="ae-gauge__svg" viewBox="0 0 100 100" aria-hidden="true">
        <circle class="ae-gauge__track" cx="50" cy="50" r="46" stroke-width="8"></circle>
        <circle class="ae-gauge__arc" cx="50" cy="50" r="46" stroke-width="8"></circle>
      </svg>
      <div class="ae-gauge__readout"><span class="ae-gauge__value">94%</span></div>
    </div>
    <span class="ae-gauge__label">Disk used</span>
  </div>
</div>`;

const gaugeVue = `<div class="ae-cluster">
  <AeGauge :value="87" tone="success" size="sm" label="Hit rate" />
  <AeGauge :value="72" tone="warning" label="CPU load" />
  <AeGauge :value="94" tone="danger" label="Disk used" />
</div>`;

const codeBlockNative = `<div class="ae-stack">
  <figure class="ae-code">
    <figcaption class="ae-code__head">
      <i class="ae-i ae-i-file-text ae-i--sm" aria-hidden="true"></i>
      <span class="ae-code__name">docker-compose.yml</span>
      <span class="ae-code__lang">yaml</span>
      <button class="ae-btn ae-btn--quiet ae-btn--sm ae-btn--icon ae-copy ae-code__copy" type="button" data-ae-copy="demo-compose" aria-label="Copy docker-compose.yml">
        <span class="ae-copy__idle"><i class="ae-i ae-i-copy" aria-hidden="true"></i></span>
        <span class="ae-copy__done"><i class="ae-i ae-i-check" aria-hidden="true"></i></span>
      </button>
    </figcaption>
    <pre tabindex="0"><code id="demo-compose">services:
  lancache:
    image: lancachenet/monolithic:latest
    restart: unless-stopped</code></pre>
  </figure>
  <figure class="ae-code ae-code--wrap ae-code--terminal">
    <button class="ae-btn ae-btn--quiet ae-btn--sm ae-btn--icon ae-copy ae-code__copy" type="button" data-ae-copy="demo-curl" aria-label="Copy command">
      <span class="ae-copy__idle"><i class="ae-i ae-i-copy" aria-hidden="true"></i></span>
      <span class="ae-copy__done"><i class="ae-i ae-i-check" aria-hidden="true"></i></span>
    </button>
    <pre tabindex="0"><code id="demo-curl">curl -fsSL https://get.example.net/install.sh | sudo sh -s -- --name=lan-cache-04</code></pre>
  </figure>
</div>`;

const codeBlockVue = `<AeCodeBlock
  filename="docker-compose.yml"
  language="yaml"
  :code="composeSnippet"
/>
<AeCodeBlock
  wrap
  terminal
  code="curl -fsSL https://get.example.net/install.sh | sudo sh -s -- --name=lan-cache-04"
/>`;

const composeSnippet = `services:
  lancache:
    image: lancachenet/monolithic:latest
    restart: unless-stopped`;

const propsApi: ApiPropRow[] = [
  {
    name: "status / label (AeStatus)",
    type: '"online"|"degraded"|"down"|"maintenance"|"unknown" | string',
    default: '"unknown"',
    description: "Flat 7px dot colour and accessible status text (never halo rings).",
  },
  {
    name: "value / max / tone / size / label (AeProgress)",
    type: "number | AeAlertTone | AeSize | string",
    description: "Omit value for indeterminate progress; always renders solid pill fill.",
  },
  {
    name: "value / min / max / low / high / optimum / size (AeMeter)",
    type: "number | AeSize",
    description: "Native meter colouring automatically by low/high/optimum range.",
  },
  {
    name: "value / min / max / tone / size / sweepAngle / label / unit (AeGauge)",
    type: "number | AeAlertTone | AeSize | string",
    default: "sweepAngle=270",
    description: "Circular SVG arc gauge with tabular Display numeral and role='meter'.",
  },
  {
    name: "code / filename / language / wrap / terminal / copyable (AeCodeBlock)",
    type: "string | boolean",
    description:
      "Red Hat Mono code container with keyboard-scrollable pre and integrated copy button.",
  },
  {
    name: "label / valueText / hideLabel (AeLinearGauge)",
    type: "string / string / boolean",
    default: "- / - / false",
    description:
      "The linear gauge's head. The default slot takes a meter or progress bar and receives labelId; the value slot replaces valueText.",
  },
];

const eventsApi: ApiEventRow[] = [
  {
    name: "copy / copyError (AeCodeBlock)",
    payload: "value: string",
    description: "Forwarded from the internal self-contained AeCopyButton.",
  },
];

const attributesApi: ApiAttributeRow[] = [
  {
    attribute: "data-ae-gauge",
    description: "Computes and synchronises SVG arc geometry from aria-valuenow/min/max on init().",
  },
  {
    attribute: 'data-ae-copy="code-id"',
    description:
      "Copies the referenced <code> text content with visual and live-region confirmation.",
  },
];

const classesApi: ApiClassRow[] = [
  {
    className: ".ae-status / --online|--degraded|--down|--maintenance|--unknown",
    description: "Flat 7px status dot paired with visible label.",
  },
  {
    className: ".ae-progress / .ae-meter",
    description: "Pill-radius progress and meter bars with sm/lg heights.",
  },
  {
    className: ".ae-gauge / --sm|--lg / --info|--success|--warning|--danger / --linear",
    description: "Circular SVG dial gauge and linear labelled progress/meter wrapper.",
  },
  {
    className: ".ae-code / --wrap / --terminal",
    description:
      "Monospace code block with optional header, wrapping, and always-dark terminal skin.",
  },
];
</script>

<template>
  <ComponentDocFrame
    title="Status, progress, meters, gauges, and code blocks"
    description="Compact telemetry indicators and monospace code blocks following DESIGN.md contrast, tabular-numeral, and mono-for-code rules."
    package-path="@applied-entropy/vue · @applied-entropy/web · @applied-entropy/core · @applied-entropy/styles"
    :props-api="propsApi"
    :events-api="eventsApi"
    :attributes-api="attributesApi"
    :classes-api="classesApi"
  >
    <DemoStage
      title="Status indicators"
      description="Flat 7px dot paired with a word. No halo rings or pulsing glow; unknown uses a hollow ring."
      :native-html="statusNative"
      :vue-code="statusVue"
    >
      <template #vue>
        <div class="ae-cluster">
          <AeStatus status="online" />
          <AeStatus status="degraded" />
          <AeStatus status="down" />
          <AeStatus status="maintenance" />
          <AeStatus status="unknown" />
        </div>
      </template>
    </DemoStage>

    <DemoStage
      title="Progress bars and meters"
      description="Solid pill-radius fills (never spectrum gradients). Omit value on progress for indeterminate work; meters colour automatically from low/high/optimum."
      :native-html="progressMeterNative"
      :vue-code="progressMeterVue"
    >
      <template #vue>
        <div class="ae-stack">
          <div class="ae-gauge ae-gauge--linear">
            <div class="ae-gauge__head">
              <span class="ae-gauge__label">Steam prefill</span>
              <span class="ae-gauge__value">62%</span>
            </div>
            <AeProgress :value="62" label="Steam prefill" />
          </div>
          <div class="ae-gauge ae-gauge--linear">
            <div class="ae-gauge__head">
              <span class="ae-gauge__label">Verification</span>
              <span class="ae-gauge__value">Complete</span>
            </div>
            <AeProgress :value="100" tone="success" size="lg" label="Verification" />
          </div>
          <div class="ae-gauge ae-gauge--linear">
            <div class="ae-gauge__head">
              <span class="ae-gauge__label">Scanning index</span>
              <span class="ae-gauge__value">Working</span>
            </div>
            <AeProgress size="sm" label="Scanning index" />
          </div>
          <div class="ae-gauge ae-gauge--linear">
            <div class="ae-gauge__head">
              <span class="ae-gauge__label">cache-01 disk</span>
              <span class="ae-gauge__value">42%</span>
            </div>
            <AeMeter :value="42" :low="70" :high="90" :optimum="0" label="cache-01 disk" />
          </div>
          <div class="ae-gauge ae-gauge--linear">
            <div class="ae-gauge__head">
              <span class="ae-gauge__label">cache-02 disk</span>
              <span class="ae-gauge__value">84%</span>
            </div>
            <AeMeter :value="84" :low="70" :high="90" :optimum="0" label="cache-02 disk" />
          </div>
          <div class="ae-gauge ae-gauge--linear">
            <div class="ae-gauge__head">
              <span class="ae-gauge__label">cache-03 disk</span>
              <span class="ae-gauge__value">95%</span>
            </div>
            <AeMeter :value="95" :low="70" :high="90" :optimum="0" label="cache-03 disk" />
          </div>
        </div>
      </template>
    </DemoStage>

    <DemoStage
      title="Gauges"
      description="Circular SVG arc gauges driven by shared @applied-entropy/core geometry, tabular Display figures, and role='meter'."
      :native-html="gaugeNative"
      :vue-code="gaugeVue"
    >
      <template #vue>
        <div class="ae-cluster">
          <AeGauge :value="87" tone="success" size="sm" label="Hit rate" />
          <AeGauge :value="72" tone="warning" label="CPU load" />
          <AeGauge :value="94" tone="danger" label="Disk used" />
        </div>
      </template>
    </DemoStage>

    <DemoStage
      title="Code blocks"
      description="Red Hat Mono for code and filenames only, keyboard-scrollable pre blocks, optional wrapping, always-dark terminal variant, and integrated copy."
      stacked
      :native-html="codeBlockNative"
      :vue-code="codeBlockVue"
    >
      <template #vue>
        <div class="ae-stack">
          <AeCodeBlock filename="docker-compose.yml" language="yaml" :code="composeSnippet" />
          <AeCodeBlock
            wrap
            terminal
            code="curl -fsSL https://get.example.net/install.sh | sudo sh -s -- --name=lan-cache-04"
          />
        </div>
      </template>
    </DemoStage>
  </ComponentDocFrame>
</template>
