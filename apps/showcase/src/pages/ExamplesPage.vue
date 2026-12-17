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

const exampleCategories: readonly {
  category: ExampleCategory;
  description: string;
}[] = [
  {
    category: "Apps",
    description:
      "Full application screens spanning sidebar, navbar and app-frame shells with live state.",
  },
  {
    category: "Sign in and account",
    description: "Standalone authentication, recovery and verification screens.",
  },
  {
    category: "Marketing and error pages",
    description: "Brand landing layouts, pricing tiers and HTTP/maintenance status screens.",
  },
  {
    category: "TV and Broadcast",
    description:
      "Specialist 1920 × 1080 10-foot television screens (@applied-entropy/tv) and NodeCG stream graphics (@applied-entropy/broadcast).",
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
          class="ae-btn ae-btn--ghost ae-btn--sm"
          href="#/examples"
          @click.prevent="emit('navigate', '/examples')"
        >
          <i class="ae-i ae-i-arrow-left ae-i--sm" aria-hidden="true" />
          All examples
        </a>
      </div>
      <component :is="activeExample.component" />
    </template>

    <div v-else-if="slug" class="ae-card">
      <div class="ae-card__body">
        <h1>Example not found</h1>
        <p class="ae-muted">
          No example page is registered for <code>{{ slug }}</code>.
        </p>
        <a
          class="ae-btn ae-btn--primary"
          href="#/examples"
          @click.prevent="emit('navigate', '/examples')"
        >
          Back to examples
        </a>
      </div>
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
        v-for="group in exampleCategories"
        :key="group.category"
        class="sc-section"
        :aria-labelledby="`ex-${group.category.toLowerCase().replaceAll(/\s+/g, '-')}`"
      >
        <h2 :id="`ex-${group.category.toLowerCase().replaceAll(/\s+/g, '-')}`">
          {{ group.category }}
        </h2>
        <p class="ae-muted">{{ group.description }}</p>

        <ul class="sc-catalogue">
          <li v-for="example in examplesForCategory(group.category)" :key="example.slug">
            <a
              class="sc-catalogue__card"
              :href="`#/examples/${example.slug}`"
              @click.prevent="emit('navigate', `/examples/${example.slug}`)"
            >
              <div class="sc-catalogue__head">
                <span class="sc-catalogue__title">{{ example.title }}</span>
                <span class="ae-badge ae-badge--success">Live</span>
              </div>
              <p class="sc-catalogue__summary">{{ example.summary }}</p>
            </a>
          </li>
          <li v-if="group.category === 'TV and Broadcast'">
            <a
              class="sc-catalogue__card"
              href="#/platform-kits"
              @click.prevent="emit('navigate', '/platform-kits')"
            >
              <div class="sc-catalogue__head">
                <span class="sc-catalogue__title">Broadcast overlays (NodeCG)</span>
                <span class="ae-badge ae-badge--info">Specialist kit</span>
              </div>
              <p class="sc-catalogue__summary">
                Stream graphics, lower-thirds, and NodeCG bundle integration documented in Platform
                Kits.
              </p>
            </a>
          </li>
        </ul>
      </section>
    </template>
  </div>
</template>
