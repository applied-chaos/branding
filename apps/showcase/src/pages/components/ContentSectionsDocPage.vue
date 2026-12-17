<script setup lang="ts">
import "@applied-entropy/styles/content";
import { AeButton, AeCard } from "@applied-entropy/vue";
import { AeBand, AeFooter, AeHero, AeRibbon, AeSection } from "@applied-entropy/vue/content";
import ComponentDocFrame from "../../components/ComponentDocFrame.vue";
import DemoStage from "../../components/DemoStage.vue";
import type {
  ApiAttributeRow,
  ApiClassRow,
  ApiPropRow,
  ApiSlotRow,
} from "../../components/apiTypes.js";
import { brandAssets } from "../../lib/brandAssets.js";

const heroNative = `<div class="ae-stack">
  <section class="ae-hero" style="--ae-hero-art: url('${brandAssets.webHero}'); --ae-hero-wave-pad: 180px">
    <div class="ae-container">
      <div class="ae-hero__body">
        <h2>Making something useful out of chaos.</h2>
        <p>Open-source tools for local events, caches, and home networks.</p>
        <div class="ae-hero__actions">
          <a class="ae-btn ae-btn--primary" href="#/components/content-sections">Get started</a>
          <a class="ae-btn ae-btn--ghost" href="#/components/content-sections">Read the docs</a>
        </div>
      </div>
    </div>
  </section>

  <section class="ae-hero ae-hero--flat">
    <div class="ae-container">
      <div class="ae-hero__body">
        <h2>Flat Ink hero</h2>
        <p>No bottom wave artwork when a page carries its own illustration.</p>
      </div>
    </div>
  </section>

  <section class="ae-hero ae-hero--split">
    <div class="ae-container">
      <div class="ae-hero__body">
        <h2>Split layout</h2>
        <p>Copy left, artwork right; stacks cleanly on narrow viewports.</p>
      </div>
      <div class="ae-hero__art">
        <img src="${brandAssets.markReversed}" alt="Applied Entropy flask mark" style="max-width:140px;margin-inline:auto">
      </div>
    </div>
  </section>
</div>`;

const heroVue = `<AeHero
  title="Making something useful out of chaos."
  lead="Open-source tools for local events, caches, and home networks."
  :art-url="webHeroUrl"
  heading-tag="h2"
>
  <template #actions>
    <AeButton variant="primary" href="#start">Get started</AeButton>
    <AeButton variant="ghost" href="#docs">Read the docs</AeButton>
  </template>
</AeHero>

<AeHero variant="flat" title="Flat Ink hero" lead="No bottom wave artwork." heading-tag="h2" />

<AeHero variant="split" title="Split layout" lead="Copy left, artwork right." heading-tag="h2">
  <template #art>
    <img :src="markReversedUrl" alt="Applied Entropy flask mark" />
  </template>
</AeHero>`;

const bandSectionNative = `<div class="ae-stack">
  <section class="ae-section ae-section--sunken" style="padding:24px">
    <h3 style="margin-top:0">Sunken section</h3>
    <p style="margin-bottom:0" class="ae-muted">Uses Panel Sunken without adding a card wrapper or narrowing prose measure.</p>
  </section>

  <section class="ae-band ae-band--ink ae-section" style="padding:32px">
    <div class="ae-cta">
      <h2>Ready to host a calmer event?</h2>
      <p class="ae-muted">Deploy a cache node in twenty minutes with zero external runtime dependencies.</p>
      <a class="ae-btn ae-btn--primary" href="#/components/content-sections">Deploy node</a>
    </div>
  </section>
</div>`;

const bandSectionVue = `<AeSection sunken>
  <h3>Sunken section</h3>
  <p class="ae-muted">Uses Panel Sunken without adding a card wrapper.</p>
</AeSection>

<AeBand tone="ink" cta title="Ready to host a calmer event?">
  <p class="ae-muted">Deploy a cache node in twenty minutes.</p>
  <AeButton variant="primary" href="#deploy">Deploy node</AeButton>
</AeBand>`;

const footerNative = `<div class="ae-stack">
  <footer class="ae-footer">
    <div class="ae-container">
      <div class="ae-footer__row">
        <a class="ae-footer__credit" href="https://appliedentropy.dev">
          <img class="ae-logo--light" src="${brandAssets.markSmall}" alt="" aria-hidden="true">
          <img class="ae-logo--dark" src="${brandAssets.markSmallReversed}" alt="" aria-hidden="true">
          <span>An Applied Entropy project</span>
        </a>
        <ul class="ae-footer__links">
          <li><a href="#/components/content-sections">Docs</a></li>
          <li><a href="#/components/content-sections">GitHub</a></li>
        </ul>
        <span>© 2026 · MIT</span>
      </div>
    </div>
  </footer>

  <footer class="ae-footer ae-footer--ink">
    <div class="ae-container">
      <div class="ae-footer__main">
        <div class="ae-footer__brand">
          <a href="https://appliedentropy.dev">
            <img src="${brandAssets.lockupHorizontalDark}" alt="Applied Entropy">
          </a>
          <p class="ae-footer__tagline">Making something useful out of chaos.</p>
        </div>
        <ul class="ae-footer__links">
          <li><a href="#/components/content-sections">Projects</a></li>
          <li><a href="#/components/content-sections">Guidelines</a></li>
        </ul>
      </div>
      <div class="ae-footer__row">
        <span>© 2026 Applied Entropy</span>
      </div>
    </div>
  </footer>
</div>`;

const footerVue = `<AeFooter
  variant="compact"
  :logo-src="markSmall"
  :logo-dark-src="markSmallReversed"
  :links="[{ label: 'Docs', href: '#docs' }, { label: 'GitHub', href: '#github' }]"
  copyright="© 2026 · MIT"
/>

<AeFooter
  variant="studio"
  ink
  :logo-dark-src="lockupHorizontalDark"
  tagline="Making something useful out of chaos."
  :links="[{ label: 'Projects', href: '#projects' }, { label: 'Guidelines', href: '#guidelines' }]"
  copyright="© 2026 Applied Entropy"
/>`;

const ribbonNative = `<div class="ae-grid--2">
  <article class="ae-card ae-ribbon-host">
    <span class="ae-ribbon">New</span>
    <div class="ae-card__body">
      <h3 class="ae-card__title">Cache warming</h3>
      <p class="ae-muted" style="margin:8px 0 0">Pre-load Steam depots the night before an event.</p>
    </div>
  </article>
  <article class="ae-card ae-ribbon-host">
    <button class="ae-ribbon ae-ribbon--accent" type="button">Upgrade</button>
    <div class="ae-card__body">
      <h3 class="ae-card__title">Home plan</h3>
      <p class="ae-muted" style="margin:8px 0 0">1 of 1 cache nodes currently in use.</p>
    </div>
  </article>
</div>`;

const ribbonVue = `<AeCard class="ae-ribbon-host">
  <AeRibbon>New</AeRibbon>
  <h3 class="ae-card__title">Cache warming</h3>
</AeCard>

<AeCard class="ae-ribbon-host">
  <AeRibbon as="button" accent>Upgrade</AeRibbon>
  <h3 class="ae-card__title">Home plan</h3>
</AeCard>`;

const propsApi: ApiPropRow[] = [
  {
    name: "variant / title / lead / artUrl (AeHero)",
    type: '"default" | "flat" | "split" | string',
    default: '"default"',
    description:
      "Always-dark Ink hero; sets --ae-hero-art when artUrl is provided so copy sits above waves.",
  },
  {
    name: "tone / cta / title (AeBand)",
    type: '"default" | "ink" | boolean | string',
    default: '"ink"',
    description: "Full-width band section with optional closing CTA layout.",
  },
  {
    name: "sunken / contained (AeSection)",
    type: "boolean",
    default: "false",
    description: "Vertical section rhythm with optional Panel Sunken background.",
  },
  {
    name: "variant / ink / tagline / links / copyright (AeFooter)",
    type: '"compact" | "studio" | boolean | AeFooterLink[]',
    default: '"compact"',
    description:
      "Project compact footer (never carries tagline) or studio footer with optional dark Ink override.",
  },
  {
    name: "accent / href / to / as (AeRibbon)",
    type: 'boolean | string | "span" | "button" | "a"',
    default: '"span"',
    description: "Corner label using Ink in light mode and Ink-on-Cyan when accent or dark mode.",
  },
];

const slotsApi: ApiSlotRow[] = [
  { name: "nav / default / actions / art (AeHero)", description: "Hero regions." },
  { name: "default (AeBand, AeSection, AeRibbon)", description: "Body and label content." },
  {
    name: "brand / credit / links / default (AeFooter)",
    description: "Custom brand lockup, project credit, link row, and legal copy.",
  },
];

const attributesApi: ApiAttributeRow[] = [
  {
    attribute: "--ae-hero-art",
    description:
      "CSS custom property supplying hero bottom wave artwork without hardcoded asset URLs.",
  },
];

const classesApi: ApiClassRow[] = [
  {
    className: ".ae-hero / --flat / --split / __body / __actions / __art",
    description: "Always-dark Ink hero layouts with copy above artwork.",
  },
  {
    className: ".ae-band / .ae-band--ink / .ae-cta / .ae-section / --sunken",
    description: "Page section rhythm and full-width Ink call-to-action bands.",
  },
  {
    className: ".ae-footer / --ink / __row / __main / __brand / __tagline / __credit / __links",
    description: "Compact project footer and studio lockup footer.",
  },
  {
    className: ".ae-ribbon-host / .ae-ribbon / .ae-ribbon--accent",
    description: "Corner badge or clickable action ribbon obeying Ink-on-Cyan.",
  },
];
</script>

<template>
  <ComponentDocFrame
    title="Hero, bands, sections, footers, and ribbons"
    description="Tier 2 marketing and page layout sections shipped strictly on the /content subpath."
    package-path="@applied-entropy/vue/content · @applied-entropy/web/content · @applied-entropy/styles/content"
    :props-api="propsApi"
    :slots-api="slotsApi"
    :attributes-api="attributesApi"
    :classes-api="classesApi"
  >
    <DemoStage
      title="Hero (default, flat, and split)"
      description="Heroes are always dark Ink regardless of theme. Copy sits strictly above the spectrum wave artwork via --ae-hero-art."
      stacked
      :native-html="heroNative"
      :vue-code="heroVue"
    >
      <template #vue>
        <div class="ae-stack">
          <AeHero
            title="Making something useful out of chaos."
            lead="Open-source tools for local events, caches, and home networks."
            :art-url="brandAssets.webHero"
            heading-tag="h2"
            style="--ae-hero-wave-pad: 180px"
          >
            <template #actions>
              <AeButton variant="primary" href="#/components/content-sections"
                >Get started</AeButton
              >
              <AeButton variant="ghost" href="#/components/content-sections"
                >Read the docs</AeButton
              >
            </template>
          </AeHero>

          <AeHero
            variant="flat"
            title="Flat Ink hero"
            lead="No bottom wave artwork when a page carries its own illustration."
            heading-tag="h2"
          />

          <AeHero
            variant="split"
            title="Split layout"
            lead="Copy left, artwork right; stacks cleanly on narrow viewports."
            heading-tag="h2"
          >
            <template #art>
              <img
                :src="brandAssets.markReversed"
                alt="Applied Entropy flask mark"
                style="max-width: 140px; margin-inline: auto"
              />
            </template>
          </AeHero>
        </div>
      </template>
    </DemoStage>

    <DemoStage
      title="Sections and Ink CTA bands"
      description="Sections separate content rhythmically without narrowing text measure; Ink bands frame closing calls to action."
      stacked
      :native-html="bandSectionNative"
      :vue-code="bandSectionVue"
    >
      <template #vue>
        <div class="ae-stack">
          <AeSection sunken style="padding: 24px">
            <h3 style="margin-top: 0">Sunken section</h3>
            <p style="margin-bottom: 0" class="ae-muted">
              Uses Panel Sunken without adding a card wrapper or narrowing prose measure.
            </p>
          </AeSection>

          <AeBand
            tone="ink"
            cta
            :contained="false"
            title="Ready to host a calmer event?"
            style="padding: 32px"
          >
            <p class="ae-muted">
              Deploy a cache node in twenty minutes with zero external runtime dependencies.
            </p>
            <AeButton variant="primary" href="#/components/content-sections">Deploy node</AeButton>
          </AeBand>
        </div>
      </template>
    </DemoStage>

    <DemoStage
      title="Footers (compact, studio, and Ink)"
      description="Compact footers credit the studio on project sites and never carry the tagline; studio footers show the horizontal lockup and optional tagline."
      stacked
      :native-html="footerNative"
      :vue-code="footerVue"
    >
      <template #vue>
        <div class="ae-stack">
          <AeFooter
            variant="compact"
            :logo-src="brandAssets.markSmall"
            :logo-dark-src="brandAssets.markSmallReversed"
            :links="[
              { label: 'Docs', href: '#/components/content-sections' },
              { label: 'GitHub', href: '#/components/content-sections' },
            ]"
            copyright="© 2026 · MIT"
          />

          <AeFooter
            variant="studio"
            ink
            :logo-dark-src="brandAssets.lockupHorizontalDark"
            tagline="Making something useful out of chaos."
            :links="[
              { label: 'Projects', href: '#/components/content-sections' },
              { label: 'Guidelines', href: '#/components/content-sections' },
            ]"
            copyright="© 2026 Applied Entropy"
          />
        </div>
      </template>
    </DemoStage>

    <DemoStage
      title="Ribbons"
      description="Use at most one corner ribbon per view. Accent ribbons obey Ink-on-Cyan in both light and dark themes."
      surface="sunken"
      :native-html="ribbonNative"
      :vue-code="ribbonVue"
    >
      <template #vue>
        <div class="ae-grid--2">
          <AeCard class="ae-ribbon-host">
            <AeRibbon>New</AeRibbon>
            <h3 class="ae-card__title">Cache warming</h3>
            <p class="ae-muted" style="margin: 8px 0 0">
              Pre-load Steam depots the night before an event.
            </p>
          </AeCard>
          <AeCard class="ae-ribbon-host">
            <AeRibbon as="button" accent>Upgrade</AeRibbon>
            <h3 class="ae-card__title">Home plan</h3>
            <p class="ae-muted" style="margin: 8px 0 0">1 of 1 cache nodes currently in use.</p>
          </AeCard>
        </div>
      </template>
    </DemoStage>
  </ComponentDocFrame>
</template>
