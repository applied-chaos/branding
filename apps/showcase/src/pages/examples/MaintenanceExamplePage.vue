<script setup lang="ts">
import { AeCard, AeDescriptionList, AeList, AeListItem, AeStatus } from "@applied-entropy/vue";
import type { AeStatusState } from "@applied-entropy/core";
import { brandAssets } from "../../lib/brandAssets.js";
import StandaloneExampleFrame from "./_shared/StandaloneExampleFrame.vue";

const emit = defineEmits<{
  navigate: [path: string];
}>();

const siteNavLinks = [
  { label: "Docs", href: "#/components" },
  { label: "Status", href: "#/examples/status" },
] as const;

const footerLinks = [
  { label: "Docs", href: "#/components" },
  { label: "Source", href: "https://github.com/applied-chaos/branding" },
  { label: "Examples", href: "#/examples" },
] as const;

const windowItems = [
  { term: "Starts", description: "Mon 14 Dec, 01:00 UTC" },
  { term: "Expected end", description: "Mon 14 Dec, 03:00 UTC" },
] as const;

const services: readonly { name: string; status: AeStatusState; label: string }[] = [
  { name: "Admin console", status: "maintenance", label: "Maintenance" },
  { name: "Voucher API", status: "maintenance", label: "Maintenance" },
  { name: "Captive portal", status: "degraded", label: "Degraded" },
  { name: "lancache", status: "online", label: "Online" },
  { name: "DNS", status: "online", label: "Online" },
];
</script>

<template>
  <StandaloneExampleFrame
    :site-nav-links="siteNavLinks"
    :footer-links="footerLinks"
    @navigate="(path) => emit('navigate', path)"
  >
    <div class="ae-error-page">
      <img
        class="ae-logo--light sc-ex-maint-mark"
        :src="brandAssets.mark"
        alt=""
        width="67"
        height="80"
      />
      <img
        class="ae-logo--dark sc-ex-maint-mark"
        :src="brandAssets.markReversed"
        alt=""
        width="67"
        height="80"
      />
      <h1>Back in a bit.</h1>
      <p class="ae-muted">
        We're swapping out the cache disks and upgrading the portal database. Sign-in and the
        voucher API are paused while we do it.
      </p>

      <AeCard class="sc-ex-maint-card">
        <AeDescriptionList :items="windowItems" columns />
      </AeCard>

      <AeList>
        <AeListItem v-for="svc in services" :key="svc.name" :title="svc.name">
          <template #trail>
            <AeStatus :status="svc.status" :label="svc.label" />
          </template>
        </AeListItem>
      </AeList>
    </div>
  </StandaloneExampleFrame>
</template>
