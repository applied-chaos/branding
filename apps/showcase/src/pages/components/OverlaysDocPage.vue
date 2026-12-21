<script setup lang="ts">
import type { AePlacement, AeTooltipPlacement } from "@applied-entropy/core";
import { AeButton, AeKbd, AePopover, AeTooltip } from "@applied-entropy/vue";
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

const popoverPlacement = ref<AePlacement>("bottom-start");
const forceFallback = ref(false);
const popoverOpen = ref(false);
const tooltipPlacement = ref<AeTooltipPlacement>("top");

const popoverClassModifier = computed(() => {
  const parts: string[] = [];
  if (popoverPlacement.value.startsWith("top")) {
    parts.push("ae-popover--top");
  }
  if (popoverPlacement.value.endsWith("end")) {
    parts.push("ae-popover--end");
  }
  return parts.length > 0 ? ` ${parts.join(" ")}` : "";
});

const popoverNativeHtml = computed(
  () => `<div class="ae-cluster">
  <button class="ae-btn ae-btn--ghost" type="button" popovertarget="sc-pop-hit" aria-haspopup="dialog" aria-expanded="false">
    Cache hit rate: 87% <i class="ae-i ae-i-info-circle" aria-hidden="true"></i>
  </button>
  <div class="ae-popover${popoverClassModifier.value}" id="sc-pop-hit" popover role="dialog" aria-labelledby="sc-pop-hit-t">
    <h3 class="ae-popover__title" id="sc-pop-hit-t">Cache hit rate</h3>
    <p class="ae-popover__body">Share of requests served from local NVMe over the last 24 hours across three nodes.</p>
    <div class="ae-popover__footer">
      <button class="ae-btn ae-btn--quiet ae-btn--sm" type="button" popovertarget="sc-pop-hit" popovertargetaction="hide">Dismiss</button>
      <button class="ae-btn ae-btn--ghost ae-btn--sm" type="button" popovertarget="sc-pop-hit" popovertargetaction="hide">Open dashboard</button>
    </div>
  </div>
</div>`,
);

const popoverVueCode = computed(
  () => `<AePopover
  v-model:open="popoverOpen"
  title="Cache hit rate"
  placement="${popoverPlacement.value}"${forceFallback.value ? '\n  :force-fallback="true"' : ""}
>
  <template #trigger="{ attrs }">
    <AeButton variant="ghost" trailing-icon="info-circle" v-bind="attrs">
      Cache hit rate: 87%
    </AeButton>
  </template>
  <p class="ae-popover__body">
    Share of requests served from local NVMe over the last 24 hours across three nodes.
  </p>
  <template #footer="{ close }">
    <AeButton variant="quiet" size="sm" @click="close">Dismiss</AeButton>
    <AeButton variant="ghost" size="sm" @click="close">Open dashboard</AeButton>
  </template>
</AePopover>`,
);

const tooltipClassModifier = computed(() =>
  tooltipPlacement.value === "top" ? "" : ` ae-tooltip--${tooltipPlacement.value}`,
);

const tooltipNativeHtml = computed(
  () => `<div class="ae-cluster">
  <span class="ae-tooltip-host">
    <button class="ae-btn ae-btn--ghost" type="button" aria-describedby="sc-tt-purge">
      <i class="ae-i ae-i-trash" aria-hidden="true"></i>Purge cache
    </button>
    <span class="ae-tooltip${tooltipClassModifier.value}" id="sc-tt-purge" role="tooltip">Deletes 1.2 TB from local disk.</span>
  </span>
  <button class="ae-btn ae-btn--ghost ae-btn--icon" type="button" aria-label="Refresh departures" data-ae-tooltip="Refresh departures (R)" data-ae-tooltip-placement="${tooltipPlacement.value}">
    <i class="ae-i ae-i-refresh" aria-hidden="true"></i>
  </button>
</div>`,
);

const tooltipVueCode = computed(
  () => `<AeTooltip content="Deletes 1.2 TB from local disk." placement="${tooltipPlacement.value}">
  <AeButton variant="ghost" icon="trash">Purge cache</AeButton>
</AeTooltip>

<AeTooltip placement="${tooltipPlacement.value}">
  <AeButton variant="ghost" icon="refresh" icon-only aria-label="Refresh departures" />
  <template #content>Refresh departures <AeKbd :keys="['R']" /></template>
</AeTooltip>`,
);

const propsApi: ApiPropRow[] = [
  {
    name: "placement (AePopover)",
    type: "'bottom-start' | 'bottom-end' | 'top-start' | 'top-end'",
    default: "'bottom-start'",
    description:
      "Preferred side and alignment relative to the trigger; flips when viewport-constrained.",
  },
  {
    name: "open (v-model:open)",
    type: "boolean",
    default: "false",
    description: "Controlled open state synced with the native Popover API.",
  },
  {
    name: "forceFallback",
    type: "boolean",
    default: "false",
    description:
      "Exercises the Headless Core JS positioning fallback even when CSS Anchor Positioning is supported.",
  },
  {
    name: "content (AeTooltip)",
    type: "string",
    default: "undefined",
    description: "Short plain-text hint. Use the #content slot for inline keyboard caps.",
  },
  {
    name: "placement (AeTooltip)",
    type: "'top' | 'bottom' | 'start' | 'end'",
    default: "'top'",
    description: "Side relative to the host trigger.",
  },
];

const eventsApi: ApiEventRow[] = [
  {
    name: "update:open (AePopover)",
    payload: "boolean",
    description: "Emitted when the popover opens or closes via trigger, Escape, or light dismiss.",
  },
];

const slotsApi: ApiSlotRow[] = [
  {
    name: "trigger (AePopover)",
    props: "{ id, open, toggle, close, attrs }",
    description: "Renders the trigger button with popovertarget and aria-expanded bindings.",
  },
  {
    name: "default / footer (AePopover)",
    props: "{ close }",
    description: "Popover body content and optional right-aligned action row.",
  },
  {
    name: "default / content (AeTooltip)",
    props: "{ id, describedBy }",
    description: "Wrapped trigger element and optional rich tooltip content.",
  },
];

const attributesApi: ApiAttributeRow[] = [
  {
    attribute: "popovertarget / popover",
    values: "element-id / auto | manual",
    description:
      "Native Popover API attributes wired automatically with anchor positioning and aria-expanded sync.",
  },
  {
    attribute: "data-ae-tooltip",
    values: "hint text",
    description:
      "Progressively attaches an accessible role='tooltip' element linked via aria-describedby. The tooltip is a manual popover, so it renders above open menus and dialogs.",
  },
  {
    attribute: "data-ae-tooltip-placement",
    values: "top | bottom | start | end",
    description: "Controls placement for shorthand data-ae-tooltip triggers.",
  },
];

const classesApi: ApiClassRow[] = [
  {
    className: ".ae-popover",
    description:
      "Floating card surface with 1px border, --ae-shadow-overlay, and --top / --end placement modifiers.",
  },
  {
    className: ".ae-popover__title / __body / __row / __footer",
    description:
      "Structured heading, muted description, inline copyable row, and action footer inside a popover.",
  },
  {
    className: ".ae-tooltip-host / .ae-tooltip",
    description:
      "Scoped anchor wrapper and inverted ink hint label with --bottom, --start, and --end modifiers.",
  },
];
</script>

<template>
  <ComponentDocFrame
    title="Popovers and tooltips"
    description="Use a tooltip for short, non-interactive hints on hover or focus, and a popover for rich floating content anchored to a single control. Both use native browser primitives first with Headless Core positioning fallback."
    package-path="@applied-entropy/vue · @applied-entropy/web"
    :props-api="propsApi"
    :events-api="eventsApi"
    :slots-api="slotsApi"
    :attributes-api="attributesApi"
    :classes-api="classesApi"
  >
    <DemoStage
      title="Popover"
      description="Native popover sits in the top layer, closes on Escape or outside click, and returns focus to its trigger."
      :native-html="popoverNativeHtml"
      :vue-code="popoverVueCode"
    >
      <template #controls>
        <label for="pop-placement-select" style="font-weight: 600">Placement</label>
        <select
          id="pop-placement-select"
          v-model="popoverPlacement"
          class="ae-select"
          style="max-width: 170px"
        >
          <option value="bottom-start">bottom-start</option>
          <option value="bottom-end">bottom-end</option>
          <option value="top-start">top-start</option>
          <option value="top-end">top-end</option>
        </select>

        <label class="ae-cluster" style="gap: 6px; font-weight: 600">
          <input v-model="forceFallback" type="checkbox" />
          Force JS fallback
        </label>
      </template>

      <template #vue>
        <div class="ae-cluster">
          <AePopover
            v-model:open="popoverOpen"
            title="Cache hit rate"
            :placement="popoverPlacement"
            :force-fallback="forceFallback"
          >
            <template #trigger="{ attrs }">
              <AeButton variant="ghost" trailing-icon="info-circle" v-bind="attrs">
                Cache hit rate: 87%
              </AeButton>
            </template>
            <p class="ae-popover__body">
              Share of requests served from local NVMe over the last 24 hours across three nodes.
            </p>
            <template #footer="{ close }">
              <AeButton variant="quiet" size="sm" @click="close">Dismiss</AeButton>
              <AeButton variant="ghost" size="sm" @click="close">Open dashboard</AeButton>
            </template>
          </AePopover>
        </div>
      </template>
    </DemoStage>

    <DemoStage
      title="Tooltip"
      description="Reveals on hover and keyboard focus, dismisses on Escape without trapping the pointer or stealing focus, and never holds interactive controls."
      :native-html="tooltipNativeHtml"
      :vue-code="tooltipVueCode"
    >
      <template #controls>
        <label for="tip-placement-select" style="font-weight: 600">Placement</label>
        <select
          id="tip-placement-select"
          v-model="tooltipPlacement"
          class="ae-select"
          style="max-width: 140px"
        >
          <option value="top">top</option>
          <option value="bottom">bottom</option>
          <option value="start">start</option>
          <option value="end">end</option>
        </select>
      </template>

      <template #vue>
        <div class="ae-cluster">
          <AeTooltip content="Deletes 1.2 TB from local disk." :placement="tooltipPlacement">
            <AeButton variant="ghost" icon="trash">Purge cache</AeButton>
          </AeTooltip>

          <AeTooltip :placement="tooltipPlacement">
            <AeButton variant="ghost" icon="refresh" icon-only aria-label="Refresh departures" />
            <template #content>Refresh departures <AeKbd :keys="['R']" /></template>
          </AeTooltip>
        </div>
      </template>
    </DemoStage>
  </ComponentDocFrame>
</template>
