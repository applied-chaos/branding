<script setup lang="ts">
import { computed } from "vue";
import { componentPages, findComponentPage } from "../registry/components.js";

const props = defineProps<{
  slug: string | null;
}>();

const emit = defineEmits<{
  navigate: [path: string];
}>();

const activePage = computed(() => (props.slug ? findComponentPage(props.slug) : undefined));
const tier1Pages = computed(() => componentPages.filter((page) => page.tier === 1));
const tier2Pages = computed(() => componentPages.filter((page) => page.tier === 2));
const specialistPages = computed(() => componentPages.filter((page) => page.tier === "specialist"));

const plannedGroups = [
  {
    tier: "Tier 1 · root",
    title: "Buttons, actions and status",
    summary:
      "Buttons, groups, split buttons, toolbars, badges, tags, avatars, status dots and key combos.",
    icon: "bolt",
  },
  {
    tier: "Tier 1 · root",
    title: "Surfaces, feedback and indicators",
    summary:
      "Cards, page headers, accordions, split panes, alerts, banners, progress, meters, spinners and skeletons.",
    icon: "layout-dashboard",
  },
  {
    tier: "Tier 1 · root",
    title: "Overlays, modals and toasts",
    summary: "Modals, drawers, popovers, tooltips, top-layer toasts and unified confirm.",
    icon: "files",
  },
  {
    tier: "Tier 1 · root",
    title: "Menus and command palette",
    summary:
      "Dropdowns, context menus, user menu, notifications and self-contained command palette.",
    icon: "command",
  },
  {
    tier: "Tier 1 · root",
    title: "Forms and rich controls",
    summary:
      "Fields, inputs, choices, switches, sliders, combobox, filter-select, OTP, tags and uploads.",
    icon: "edit",
  },
  {
    tier: "Tier 1 · root",
    title: "Navigation, app frames and wizards",
    summary:
      "App shell, collapsible sidebar rail, navbar, subnav, tabs, breadcrumbs, pagination, steps and wizard.",
    icon: "layout-sidebar",
  },
  {
    tier: "Tier 1 · root",
    title: "Data display",
    summary:
      "Tables, lists, description lists, stats, timelines, file trees, empty states and code blocks.",
    icon: "database",
  },
  {
    tier: "Tier 2 · /charts",
    title: "Charts",
    summary: "Lines, bars, stacked bars, donuts, heat maps, legends and interactive tooltips.",
    icon: "chart-bar",
  },
  {
    tier: "Tier 2 · /logs",
    title: "Logs and DevOps",
    summary: "Live streaming log viewer, audit logs and build output logs.",
    icon: "terminal-2",
  },
  {
    tier: "Tier 2 · /media",
    title: "Media and attachments",
    summary: "Galleries, lightbox, carousel, media players, track queues and attachment rows.",
    icon: "photo",
  },
  {
    tier: "Tier 2 · /planning",
    title: "Planning",
    summary:
      "Month and week calendars, date pickers, kanban boards, task lists and gantt timelines.",
    icon: "calendar",
  },
  {
    tier: "Tier 2 · /content",
    title: "Content and marketing",
    summary: "Prose, changelogs, pricing plans, invoices, profiles, chat threads and comments.",
    icon: "book",
  },
] as const;
</script>

<template>
  <div class="ae-container sc-page-wrap">
    <div class="sc-two-col">
      <nav class="sc-toc" aria-label="Components">
        <p class="sc-toc__heading">Catalogue</p>
        <ul>
          <li>
            <a
              href="#/components"
              :aria-current="slug === null ? 'page' : undefined"
              @click.prevent="emit('navigate', '/components')"
            >
              All components
            </a>
          </li>
        </ul>

        <template v-if="tier1Pages.length > 0">
          <p class="sc-toc__heading" style="margin-top: var(--ae-space-4)">Tier 1 · Core App UI</p>
          <ul>
            <li v-for="page in tier1Pages" :key="page.slug">
              <a
                :href="`#/components/${page.slug}`"
                :aria-current="slug === page.slug ? 'page' : undefined"
                @click.prevent="emit('navigate', `/components/${page.slug}`)"
              >
                {{ page.title }}
              </a>
            </li>
          </ul>
        </template>

        <template v-if="tier2Pages.length > 0">
          <p class="sc-toc__heading" style="margin-top: var(--ae-space-4)">Tier 2 · Subpaths</p>
          <ul>
            <li v-for="page in tier2Pages" :key="page.slug">
              <a
                :href="`#/components/${page.slug}`"
                :aria-current="slug === page.slug ? 'page' : undefined"
                @click.prevent="emit('navigate', `/components/${page.slug}`)"
              >
                {{ page.title }}
              </a>
            </li>
          </ul>
        </template>

        <template v-if="specialistPages.length > 0">
          <p class="sc-toc__heading" style="margin-top: var(--ae-space-4)">Specialist</p>
          <ul>
            <li v-for="page in specialistPages" :key="page.slug">
              <a
                :href="`#/components/${page.slug}`"
                :aria-current="slug === page.slug ? 'page' : undefined"
                @click.prevent="emit('navigate', `/components/${page.slug}`)"
              >
                {{ page.title }}
              </a>
            </li>
          </ul>
        </template>
      </nav>

      <div>
        <component :is="activePage.component" v-if="activePage" />

        <div v-else-if="slug" class="sc-card">
          <h1>Component not found</h1>
          <p class="ae-muted">
            No component page is registered for <code>{{ slug }}</code>.
          </p>
          <a
            class="sc-btn sc-btn--primary"
            href="#/components"
            @click.prevent="emit('navigate', '/components')"
          >
            Back to components
          </a>
        </div>

        <template v-else>
          <header class="sc-page-intro">
            <h1>Components</h1>
            <p class="ae-lead">
              Every component ships with parity across
              <strong>Native Helpers</strong> (<code>@applied-entropy/web</code>) and self-contained
              <strong>Vue Components</strong>
              (<code>@applied-entropy/vue</code>), rendered against shared layered
              <strong>Core Styles</strong>.
            </p>
          </header>

          <section class="sc-section" aria-labelledby="c-live">
            <h2 id="c-live">Live documentation</h2>
            <p class="ae-muted">
              Component pages are auto-discovered from
              <code>apps/showcase/src/pages/components/*.page.ts</code>.
            </p>
            <ul class="sc-catalogue">
              <li v-for="page in componentPages" :key="page.slug">
                <a
                  class="sc-catalogue__card"
                  :href="`#/components/${page.slug}`"
                  @click.prevent="emit('navigate', `/components/${page.slug}`)"
                >
                  <div class="sc-catalogue__head">
                    <span class="sc-catalogue__title">
                      <i class="ae-i" :class="`ae-i-${page.icon}`" aria-hidden="true" />
                      {{ page.title }}
                    </span>
                    <span class="sc-badge sc-badge--info">
                      {{
                        page.tier === "specialist"
                          ? "Specialist"
                          : page.subpath
                            ? `Tier 2 · ${page.subpath}`
                            : `Tier ${page.tier}`
                      }}
                    </span>
                  </div>
                  <p class="sc-catalogue__summary">{{ page.summary }}</p>
                </a>
              </li>
            </ul>
          </section>

          <section class="sc-section" aria-labelledby="c-roadmap">
            <h2 id="c-roadmap">1.0 component roadmap</h2>
            <p class="ae-muted">
              Tier 1 ships in the root package entrypoints; Tier 2 ships under tree-shakeable
              subpath exports with <code>sideEffects: false</code>.
            </p>
            <ul class="sc-catalogue">
              <li v-for="group in plannedGroups" :key="group.title">
                <div class="sc-catalogue__card">
                  <div class="sc-catalogue__head">
                    <span class="sc-catalogue__title">
                      <i class="ae-i" :class="`ae-i-${group.icon}`" aria-hidden="true" />
                      {{ group.title }}
                    </span>
                    <span class="sc-badge">{{ group.tier }}</span>
                  </div>
                  <p class="sc-catalogue__summary">{{ group.summary }}</p>
                </div>
              </li>
            </ul>
          </section>
        </template>
      </div>
    </div>
  </div>
</template>
