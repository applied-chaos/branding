<script setup lang="ts">
import { computed } from "vue";
import { examplePages, findExamplePage } from "../registry/examples.js";
import type { ExampleCategory } from "../registry/types.js";

const props = defineProps<{
  slug: string | null;
}>();

const emit = defineEmits<{
  navigate: [path: string];
}>();

const activeExample = computed(() => (props.slug ? findExamplePage(props.slug) : undefined));

const plannedCategories: readonly {
  category: ExampleCategory;
  description: string;
  screens: readonly string[];
}[] = [
  {
    category: "Apps",
    description:
      "Full application screens spanning sidebar, navbar and app-frame shells with live state.",
    screens: [
      "Dashboard",
      "Settings",
      "Profile",
      "Search results",
      "Live logs",
      "Tasks board",
      "Calendar",
      "Support inbox",
      "Files",
      "Gallery",
      "Music queue",
      "Status page",
      "Invoice",
      "Empty project",
      "Onboarding wizard",
    ],
  },
  {
    category: "Sign in and account",
    description: "Standalone authentication, recovery and verification screens.",
    screens: [
      "Sign in",
      "Sign in, cover",
      "Sign up",
      "Forgotten password",
      "Reset password",
      "Two-step code",
      "Lock screen",
    ],
  },
  {
    category: "Marketing and error pages",
    description: "Brand landing layouts, pricing tiers and HTTP/maintenance status screens.",
    screens: ["Pricing", "Not found (404)", "Server error (500)", "Maintenance"],
  },
  {
    category: "TV and Broadcast",
    description:
      "Specialist 1920 × 1080 10-foot television screens (@applied-entropy/tv) and NodeCG stream graphics (@applied-entropy/broadcast).",
    screens: ["TV menu", "TV sign in", "TV music", "TV video", "TV browse", "Broadcast overlays"],
  },
];

function examplesForCategory(category: ExampleCategory) {
  return examplePages.filter((page) => page.category === category);
}
</script>

<template>
  <div class="ae-container sc-page-wrap">
    <template v-if="activeExample">
      <div style="margin-bottom: var(--ae-space-4)">
        <a
          class="sc-btn sc-btn--sm"
          href="#/examples"
          @click.prevent="emit('navigate', '/examples')"
        >
          <i class="ae-i ae-i-arrow-left ae-i--sm" aria-hidden="true" />
          All examples
        </a>
      </div>
      <component :is="activeExample.component" />
    </template>

    <div v-else-if="slug" class="sc-card">
      <h1>Example not found</h1>
      <p class="ae-muted">
        No example page is registered for <code>{{ slug }}</code>.
      </p>
      <a
        class="sc-btn sc-btn--primary"
        href="#/examples"
        @click.prevent="emit('navigate', '/examples')"
      >
        Back to examples
      </a>
    </div>

    <template v-else>
      <header class="sc-page-intro">
        <h1>Examples</h1>
        <p class="ae-lead">
          Full-page application screens, authentication flows, marketing pages, and 10-foot TV
          layouts built exclusively with Applied Entropy packages. Example modules auto-register
          from <code>apps/showcase/src/pages/examples/*.page.ts</code>.
        </p>
      </header>

      <section
        v-for="group in plannedCategories"
        :key="group.category"
        class="sc-section"
        :aria-labelledby="`ex-${group.category.toLowerCase().replaceAll(/\s+/g, '-')}`"
      >
        <h2 :id="`ex-${group.category.toLowerCase().replaceAll(/\s+/g, '-')}`">
          {{ group.category }}
        </h2>
        <p class="ae-muted">{{ group.description }}</p>

        <ul v-if="examplesForCategory(group.category).length > 0" class="sc-catalogue">
          <li v-for="example in examplesForCategory(group.category)" :key="example.slug">
            <a
              class="sc-catalogue__card"
              :href="`#/examples/${example.slug}`"
              @click.prevent="emit('navigate', `/examples/${example.slug}`)"
            >
              <div class="sc-catalogue__head">
                <span class="sc-catalogue__title">{{ example.title }}</span>
                <span class="sc-badge sc-badge--success">Live</span>
              </div>
              <p class="sc-catalogue__summary">{{ example.summary }}</p>
            </a>
          </li>
        </ul>

        <div v-else class="sc-card" style="margin-top: var(--ae-space-4)">
          <div class="ae-cluster">
            <span v-for="screen in group.screens" :key="screen" class="sc-badge">
              {{ screen }}
            </span>
          </div>
        </div>
      </section>
    </template>
  </div>
</template>
