<script setup lang="ts">
import { AeAlert, AeBanner, AeButton } from "@applied-entropy/vue";
import { ref } from "vue";
import ComponentDocFrame from "../../components/ComponentDocFrame.vue";
import DemoStage from "../../components/DemoStage.vue";
import type {
  ApiAttributeRow,
  ApiClassRow,
  ApiEventRow,
  ApiPropRow,
  ApiSlotRow,
} from "../../components/apiTypes.js";

const alertDismissed = ref(false);
const bannerDismissed = ref(false);

const alertsNative = `<div class="ae-stack">
  <div class="ae-alert ae-alert--info" role="status">
    <i class="ae-i ae-i-info-circle ae-alert__icon" aria-hidden="true"></i>
    <div class="ae-alert__body"><strong>Cache warming</strong><p>mum-04 is syncing the top 200 titles.</p></div>
    <a class="ae-alert__link" href="#/components/feedback">Watch progress</a>
  </div>
  <div class="ae-alert ae-alert--success" role="status">
    <i class="ae-i ae-i-circle-check ae-alert__icon" aria-hidden="true"></i>
    <div class="ae-alert__body"><strong>Disk added</strong><p>4 TB of extra capacity is available.</p></div>
  </div>
  <div class="ae-alert ae-alert--warning" role="status">
    <i class="ae-i ae-i-alert-triangle ae-alert__icon" aria-hidden="true"></i>
    <div class="ae-alert__body"><strong>Certificate expires in 6 days</strong><p>The last two renewals failed.</p></div>
    <button class="ae-alert__close" type="button" data-ae-dismiss=".ae-alert" aria-label="Dismiss alert">
      <i class="ae-i ae-i-x" aria-hidden="true"></i>
    </button>
  </div>
  <div class="ae-alert ae-alert--danger" role="alert">
    <i class="ae-i ae-i-alert-circle ae-alert__icon" aria-hidden="true"></i>
    <div class="ae-alert__body"><strong>Deploy failed</strong><p>The apt mirror returned a 503.</p></div>
    <div class="ae-alert__actions">
      <button class="ae-btn ae-btn--danger ae-btn--sm" type="button">Retry</button>
    </div>
  </div>
</div>`;

const alertsVue = `<AeAlert tone="info" title="Cache warming" link-label="Watch progress" link-href="#/components/feedback">
  mum-04 is syncing the top 200 titles.
</AeAlert>
<AeAlert tone="success" title="Disk added">4 TB of extra capacity is available.</AeAlert>
<AeAlert v-model:dismissed="alertDismissed" tone="warning" title="Certificate expires in 6 days" dismissible>
  The last two renewals failed.
</AeAlert>
<AeAlert tone="danger" title="Deploy failed">
  The apt mirror returned a 503.
  <template #actions><AeButton variant="danger" size="sm">Retry</AeButton></template>
</AeAlert>`;

const bannersNative = `<div class="ae-stack">
  <div class="ae-banner ae-banner--info" role="note">
    <div class="ae-banner__inner">
      <i class="ae-i ae-i-info-circle ae-banner__icon" aria-hidden="true"></i>
      <p class="ae-banner__text"><strong>Event signups are open.</strong> Main hall playlist is running.</p>
      <a class="ae-banner__link" href="#/components/feedback">Schedule</a>
      <button class="ae-banner__close" type="button" data-ae-dismiss=".ae-banner" aria-label="Dismiss announcement">
        <i class="ae-i ae-i-x" aria-hidden="true"></i>
      </button>
    </div>
  </div>
  <div class="ae-banner ae-banner--warning" role="note">
    <div class="ae-banner__inner">
      <i class="ae-i ae-i-alert-triangle ae-banner__icon" aria-hidden="true"></i>
      <p class="ae-banner__text"><strong>Degraded.</strong> Cache node mum-02 is evicting heavily.</p>
      <a class="ae-banner__link" href="#/components/feedback">Status page</a>
    </div>
  </div>
  <div class="ae-banner ae-banner--maintenance" role="note">
    <div class="ae-banner__inner">
      <i class="ae-i ae-i-clock ae-banner__icon" aria-hidden="true"></i>
      <p class="ae-banner__text"><strong>Planned maintenance</strong> Sunday 02:00 to 04:00 BST.</p>
      <a class="ae-banner__link" href="#/components/feedback">What changes</a>
    </div>
  </div>
</div>`;

const bannersVue = `<AeBanner v-model:dismissed="bannerDismissed" tone="info" title="Event signups are open." link-label="Schedule" link-href="#/components/feedback" dismissible inline>
  Main hall playlist is running.
</AeBanner>
<AeBanner tone="warning" title="Degraded." link-label="Status page" link-href="#/components/feedback" inline>
  Cache node mum-02 is evicting heavily.
</AeBanner>
<AeBanner tone="maintenance" title="Planned maintenance" link-label="What changes" link-href="#/components/feedback" inline>
  Sunday 02:00 to 04:00 BST.
</AeBanner>`;

const propsApi: ApiPropRow[] = [
  {
    name: "tone (AeAlert)",
    type: '"info" | "success" | "warning" | "danger"',
    default: '"info"',
    description: "Semantic tone controlling border, tint, icon, and ARIA role.",
  },
  {
    name: "title / icon / assertive (AeAlert)",
    type: "string | AeIconName | false | boolean",
    description:
      "Bold lead text, icon override (or false to hide), and explicit role='alert' flag.",
  },
  {
    name: "dismissible / v-model:dismissed (AeAlert, AeBanner)",
    type: "boolean",
    default: "false",
    description: "Shows a 30px close button and syncs dismissed visibility.",
  },
  {
    name: "stacked / compact (AeAlert)",
    type: "boolean",
    default: "false",
    description: "Places body below title or tightens padding for one-line inline messages.",
  },
  {
    name: "tone (AeBanner)",
    type: '"info" | "warning" | "maintenance"',
    default: '"info"',
    description:
      "Site-wide strip tone; maintenance uses inverted ink so it is never confused with errors.",
  },
  {
    name: "inline / label (AeBanner)",
    type: "boolean | string",
    description:
      "Switches role from region to note for card/preview contexts, or sets region aria-label.",
  },
];

const eventsApi: ApiEventRow[] = [
  {
    name: "dismiss / update:dismissed",
    payload: "boolean",
    description: "Fired when the user clicks the dismiss button.",
  },
  {
    name: "ae:dismiss (Native)",
    payload: "CustomEvent<{ target, trigger }>",
    description: "Cancelable event fired before data-ae-dismiss hides the container.",
  },
];

const slotsApi: ApiSlotRow[] = [
  {
    name: "icon / default / link / actions",
    description: "Custom icon override, message text, inline link, and trailing button actions.",
  },
];

const attributesApi: ApiAttributeRow[] = [
  {
    attribute: 'data-ae-dismiss=".ae-alert"',
    description:
      "Hides the nearest matching ancestor, moves focus cleanly, and announces dismissal.",
  },
  {
    attribute: 'data-ae-dismiss-mode="destroy"',
    description: "Removes the element from the DOM instead of setting hidden.",
  },
];

const classesApi: ApiClassRow[] = [
  {
    className: ".ae-alert / --info|success|warning|danger / --compact / --stacked",
    description: "Tinted alert container with 55% tone border and 10px radius.",
  },
  {
    className: ".ae-banner / --info|warning|maintenance",
    description: "Full-width site announcement strip with tone bottom rule.",
  },
];
</script>

<template>
  <ComponentDocFrame
    title="Alerts and banners"
    description="Inline alerts explain states beside content using role='status' or role='alert'; full-width banners announce site-wide events and maintenance."
    package-path="@applied-entropy/vue · @applied-entropy/web · @applied-entropy/styles"
    :props-api="propsApi"
    :events-api="eventsApi"
    :slots-api="slotsApi"
    :attributes-api="attributesApi"
    :classes-api="classesApi"
  >
    <DemoStage
      title="Alerts"
      description="Danger alerts switch automatically to role='alert'. Click the close button to test live dismissal."
      stacked
      :native-html="alertsNative"
      :vue-code="alertsVue"
    >
      <template #vue>
        <div class="ae-stack">
          <AeAlert
            tone="info"
            title="Cache warming"
            link-label="Watch progress"
            link-href="#/components/feedback"
          >
            mum-04 is syncing the top 200 titles.
          </AeAlert>
          <AeAlert tone="success" title="Disk added">
            4 TB of extra capacity is available.
          </AeAlert>
          <AeAlert
            v-model:dismissed="alertDismissed"
            tone="warning"
            title="Certificate expires in 6 days"
            dismissible
          >
            The last two renewals failed.
          </AeAlert>
          <AeAlert tone="danger" title="Deploy failed">
            The apt mirror returned a 503.
            <template #actions>
              <AeButton variant="danger" size="sm">Retry</AeButton>
            </template>
          </AeAlert>
          <div v-if="alertDismissed">
            <AeButton variant="quiet" size="sm" @click="alertDismissed = false">
              Restore dismissed alert
            </AeButton>
          </div>
        </div>
      </template>
    </DemoStage>

    <DemoStage
      title="Banners"
      description="Info, warning, and inverted-ink maintenance banners with inline links and optional dismiss."
      stacked
      :native-html="bannersNative"
      :vue-code="bannersVue"
    >
      <template #vue>
        <div class="ae-stack">
          <AeBanner
            v-model:dismissed="bannerDismissed"
            tone="info"
            title="Event signups are open."
            link-label="Schedule"
            link-href="#/components/feedback"
            dismissible
            inline
          >
            Main hall playlist is running.
          </AeBanner>
          <AeBanner
            tone="warning"
            title="Degraded."
            link-label="Status page"
            link-href="#/components/feedback"
            inline
          >
            Cache node mum-02 is evicting heavily.
          </AeBanner>
          <AeBanner
            tone="maintenance"
            title="Planned maintenance"
            link-label="What changes"
            link-href="#/components/feedback"
            inline
          >
            Sunday 02:00 to 04:00 BST.
          </AeBanner>
          <div v-if="bannerDismissed">
            <AeButton variant="quiet" size="sm" @click="bannerDismissed = false">
              Restore dismissed banner
            </AeButton>
          </div>
        </div>
      </template>
    </DemoStage>
  </ComponentDocFrame>
</template>
