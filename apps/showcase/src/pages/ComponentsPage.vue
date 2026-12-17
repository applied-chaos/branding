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

        <div v-else-if="slug" class="ae-card">
          <div class="ae-card__body">
            <h1>Component not found</h1>
            <p class="ae-muted">
              No component page is registered for <code>{{ slug }}</code>.
            </p>
            <a
              class="ae-btn ae-btn--primary"
              href="#/components"
              @click.prevent="emit('navigate', '/components')"
            >
              Back to components
            </a>
          </div>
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
                    <span class="ae-badge ae-badge--info">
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
        </template>
      </div>
    </div>
  </div>
</template>
