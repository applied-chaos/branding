<script setup lang="ts">
import { AeButton, AeCopyButton, useToast } from "@applied-entropy/vue";
import StandaloneExampleFrame from "./_shared/StandaloneExampleFrame.vue";

const emit = defineEmits<{
  navigate: [path: string];
}>();

const { toast } = useToast();

const siteNavLinks = [
  { label: "Docs", href: "#/components" },
  { label: "Status", href: "#/examples/status" },
] as const;

const footerLinks = [
  { label: "Docs", href: "#/components" },
  { label: "Source", href: "https://github.com/applied-chaos/branding" },
  { label: "Examples", href: "#/examples" },
] as const;

function handleRetry(): void {
  toast({
    title: "Retrying request",
    message: "This is an example page, so no request was sent.",
    tone: "info",
  });
}
</script>

<template>
  <StandaloneExampleFrame
    :site-nav-links="siteNavLinks"
    :footer-links="footerLinks"
    @navigate="(path) => emit('navigate', path)"
  >
    <div class="ae-error-page">
      <h1>We broke something.</h1>
      <p class="ae-muted">
        The portal hit an error it didn't expect and gave up. That's on us, not you. Your vouchers
        and sessions are safe, and someone has been paged.
      </p>
      <p class="sc-ex-err-ref-row">
        <span>Quote this reference if you get in touch:</span>
        <code class="sc-ex-err-ref">INC-20261213-7F3A</code>
        <AeCopyButton value="INC-20261213-7F3A" size="sm" label="Copy" copied-label="Copied" />
      </p>
      <div class="ae-error-page__actions">
        <AeButton variant="primary" icon="refresh" @click="handleRetry"> Try again </AeButton>
        <AeButton
          variant="ghost"
          href="#/examples/maintenance"
          @click.prevent="emit('navigate', '/examples/maintenance')"
        >
          Check status
        </AeButton>
      </div>
    </div>
  </StandaloneExampleFrame>
</template>
