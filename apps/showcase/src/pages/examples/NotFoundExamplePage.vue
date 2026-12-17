<script setup lang="ts">
import { AeButton, AeSearch } from "@applied-entropy/vue";
import { ref } from "vue";
import { brandAssets } from "../../lib/brandAssets.js";
import StandaloneExampleFrame from "./_shared/StandaloneExampleFrame.vue";

const emit = defineEmits<{
  navigate: [path: string];
}>();

const query = ref("");

const siteNavLinks = [
  { label: "Docs", href: "#/components" },
  { label: "Status", href: "#/examples/status" },
] as const;

const footerLinks = [
  { label: "Docs", href: "#/components" },
  { label: "Source", href: "https://github.com/applied-chaos/branding" },
  { label: "Examples", href: "#/examples" },
] as const;
</script>

<template>
  <StandaloneExampleFrame
    :site-nav-links="siteNavLinks"
    :footer-links="footerLinks"
    @navigate="(path) => emit('navigate', path)"
  >
    <div class="ae-error-page">
      <img class="ae-logo--light" :src="brandAssets.mark" alt="" width="100" height="120" />
      <img class="ae-logo--dark" :src="brandAssets.markReversed" alt="" width="100" height="120" />
      <h1>This page wandered off.</h1>
      <p class="ae-muted">
        Nothing lives at <code>/docs/portal/vouchers-v2</code> any more, and that's probably our
        fault. We moved the aperture docs around and a few links didn't make the trip.
      </p>
      <form role="search" @submit.prevent>
        <label class="ae-label ae-visually-hidden" for="nf-search">Search the docs</label>
        <AeSearch
          id="nf-search"
          v-model="query"
          size="lg"
          placeholder="Search the docs"
          autocomplete="off"
        />
      </form>
      <div class="ae-error-page__actions">
        <AeButton
          variant="primary"
          href="#/examples"
          @click.prevent="emit('navigate', '/examples')"
        >
          Back to the start
        </AeButton>
        <AeButton
          variant="ghost"
          icon="brand-github"
          href="https://github.com/applied-chaos/branding/issues"
        >
          Report a broken link
        </AeButton>
      </div>
    </div>
  </StandaloneExampleFrame>
</template>
