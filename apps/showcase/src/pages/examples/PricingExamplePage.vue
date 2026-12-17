<script setup lang="ts">
import { AeAccordion, AeAccordionItem, AeAlert, AeButton } from "@applied-entropy/vue";
import { AePlan, AePricing } from "@applied-entropy/vue/content";
import StandaloneExampleFrame from "./_shared/StandaloneExampleFrame.vue";

const emit = defineEmits<{
  navigate: [path: string];
}>();

const siteNavLinks = [
  { label: "Docs", href: "#/components" },
  { label: "Pricing", href: "#/examples/pricing", current: true },
  { label: "GitHub", href: "https://github.com/applied-chaos/branding" },
  { label: "Sign in", href: "#/examples/sign-in" },
] as const;

const footerLinks = [
  { label: "Docs", href: "#/components" },
  { label: "Examples", href: "#/examples" },
] as const;

const faqs = [
  {
    q: "Where do the nodes run?",
    a: "On our own hardware at two UK sites, announced from AS204776. Your clients resolve game CDNs through a lancache-dns address we give you, so nothing runs on your network except the resolver.",
    open: true,
  },
  {
    q: "How much disk does an event get?",
    a: "Pop-up events get 1 TB, Event gets 4 TB and League gets 16 TB per site. Eviction starts at 95%, and the least recently used depots go first.",
    open: false,
  },
  {
    q: "Which services are cached?",
    a: "Steam, Epic Games, Battle.net, Riot and the EA app. Anything we do not cache passes straight through to the upstream CDN.",
    open: false,
  },
  {
    q: "What happens if the hosted cache goes down?",
    a: "Clients fall back to the upstream CDN within a few seconds, so downloads slow down but never stop. You get an alert in the event channel as well.",
    open: false,
  },
  {
    q: "Can I run my own nodes as well?",
    a: "Yes. Self-hosted nodes join the same event and show up in the same dashboard. The open-source lancache setup stays free.",
    open: false,
  },
] as const;
</script>

<template>
  <StandaloneExampleFrame
    mode="flow"
    :site-nav-links="siteNavLinks"
    :footer-links="footerLinks"
    @navigate="(path) => emit('navigate', path)"
  >
    <div class="ae-container">
      <div class="sc-ex-pricing-intro">
        <h1>Hosted lancache</h1>
        <p class="ae-lead">
          A game-download cache for your LAN, run for you. Pay per event, or by the month if you
          never switch off.
        </p>
        <AeAlert tone="info" compact> Illustrative pricing. These tiers are not on sale. </AeAlert>
      </div>

      <AePricing class="sc-ex-pricing-grid">
        <AePlan
          name="Pop-up"
          heading-tag="h2"
          price="£19"
          period="per event"
          description="A one-night meetup of up to 100 clients."
          :features="[
            '1 cache node, 1 TB',
            'Steam and Epic',
            'Hit rate dashboard',
            'Community support',
          ]"
        >
          <template #action>
            <AeButton
              variant="ghost"
              href="#/examples/sign-in"
              @click.prevent="emit('navigate', '/examples/sign-in')"
            >
              Start a pop-up
            </AeButton>
          </template>
        </AePlan>

        <AePlan
          name="Event"
          heading-tag="h2"
          price="£49"
          period="per event"
          description="A weekend LAN of up to 400 clients."
          featured
          :features="[
            '3 cache nodes, 4 TB',
            'Every supported service',
            'Cache warming the night before',
            'Email support in 4 hours',
          ]"
        >
          <template #action>
            <AeButton
              variant="primary"
              href="#/examples/sign-in"
              @click.prevent="emit('navigate', '/examples/sign-in')"
            >
              Choose Event
            </AeButton>
          </template>
        </AePlan>

        <AePlan
          name="League"
          heading-tag="h2"
          price="£199"
          period="per month"
          description="A venue or league that runs all year."
          :features="[
            'Unlimited events, 16 TB',
            'Your own lancache-dns address',
            '90 days of logs',
            'Named engineer on call',
          ]"
        >
          <template #action>
            <AeButton
              variant="ghost"
              href="#/examples/sign-in"
              @click.prevent="emit('navigate', '/examples/sign-in')"
            >
              Talk to us
            </AeButton>
          </template>
        </AePlan>
      </AePricing>

      <section class="sc-ex-pricing-faq" aria-labelledby="faq-title">
        <h2 id="faq-title">Questions</h2>
        <AeAccordion>
          <AeAccordionItem v-for="item in faqs" :key="item.q" :title="item.q" :open="item.open">
            <p>{{ item.a }}</p>
          </AeAccordionItem>
        </AeAccordion>
      </section>
    </div>
  </StandaloneExampleFrame>
</template>
