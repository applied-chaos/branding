<script setup lang="ts">
import {
  AeBreadcrumb,
  AeSearch,
  AeSidebar,
  type AeBreadcrumbItem,
  type AeSidebarSection,
} from "@applied-entropy/vue";
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import {
  COMPONENT_CATEGORIES,
  componentNavGroups,
  componentPages,
  findComponentAlias,
  findComponentPage,
  pageEntries,
  toAnchor,
} from "../registry/components.js";
import type { ShowcaseComponentEntry, ShowcaseComponentPage } from "../registry/types.js";

const props = defineProps<{
  slug: string | null;
  sectionAnchor?: string | null;
}>();

const emit = defineEmits<{
  navigate: [path: string, sectionAnchor?: string | null];
}>();

const query = ref("");
const navOpen = ref(true);
let wideQuery: MediaQueryList | undefined;

const activePage = computed(() => (props.slug ? findComponentPage(props.slug) : undefined));
const alias = computed(() =>
  props.slug && !activePage.value ? findComponentAlias(props.slug) : undefined,
);

function tierLabel(page: ShowcaseComponentPage): string {
  if (page.tier === "specialist") return "Specialist";
  return page.subpath ? `Tier 2 · ${page.subpath}` : `Tier ${page.tier}`;
}

function entryHref(page: ShowcaseComponentPage, entry: ShowcaseComponentEntry): string {
  return entry.anchor
    ? `#/components/${page.slug}?section=${encodeURIComponent(entry.anchor)}`
    : `#/components/${page.slug}`;
}

const currentAnchor = computed(() => {
  const page = activePage.value;
  if (!page) return null;
  return props.sectionAnchor ?? pageEntries(page)[0]?.anchor ?? null;
});

const sidebarSections = computed<AeSidebarSection[]>(() => {
  const needle = query.value.trim().toLowerCase();
  return componentNavGroups()
    .map((group) => {
      const items = group.items
        .filter(({ entry }) => `${entry.name} ${group.name}`.toLowerCase().includes(needle))
        .map(({ page, entry }) => ({
          id: `${page.slug}:${entry.anchor}`,
          label: entry.name,
          href: entryHref(page, entry),
          current: page.slug === props.slug && entry.anchor === currentAnchor.value,
        }));
      return {
        id: group.name,
        heading: group.name,
        open: Boolean(needle) || !props.slug || items.some((item) => item.current),
        items,
      };
    })
    .filter((section) => section.items.length > 0);
});

const pageGroups = computed(() => {
  const known: readonly string[] = COMPONENT_CATEGORIES;
  return [...COMPONENT_CATEGORIES, "Other"]
    .map((name) => ({
      name,
      pages: componentPages.filter(
        (page) => (known.includes(page.category) ? page.category : "Other") === name,
      ),
    }))
    .filter((group) => group.pages.length > 0);
});

const breadcrumbs = computed<AeBreadcrumbItem[]>(() => {
  const page = activePage.value;
  if (!page) return [];
  const entry = pageEntries(page).find((item) => item.anchor === props.sectionAnchor);
  return [
    { label: "Components", href: "#/components" },
    { label: page.title, href: `#/components/${page.slug}`, current: !entry },
    ...(entry ? [{ label: entry.name, current: true }] : []),
  ];
});

function scrollToAnchor(): void {
  void nextTick(() => {
    const target = props.sectionAnchor ? document.getElementById(props.sectionAnchor) : null;
    if (target) target.scrollIntoView({ block: "start" });
    else window.scrollTo({ top: 0 });
  });
}

function followAlias(): boolean {
  if (!alias.value) return false;
  emit("navigate", `/components/${alias.value.page.slug}`, alias.value.entry.anchor);
  return true;
}

watch(
  () => [props.slug, props.sectionAnchor] as const,
  () => {
    if (followAlias()) return;
    if (wideQuery && !wideQuery.matches) navOpen.value = false;
    scrollToAnchor();
  },
);

function syncWide(): void {
  navOpen.value = wideQuery?.matches ?? true;
}

onMounted(() => {
  wideQuery = window.matchMedia("(width >= 1000px)");
  syncWide();
  wideQuery.addEventListener("change", syncWide);
  if (!followAlias() && props.sectionAnchor) scrollToAnchor();
});

onBeforeUnmount(() => wideQuery?.removeEventListener("change", syncWide));
</script>

<template>
  <div class="ae-container sc-page-wrap">
    <div class="sc-two-col sc-two-col--sidebar">
      <details
        class="sc-catalogue-nav"
        :open="navOpen"
        @toggle="navOpen = ($event.target as HTMLDetailsElement).open"
      >
        <summary class="ae-btn ae-btn--secondary sc-catalogue-nav__toggle">
          <i class="ae-i ae-i-list ae-i--sm" aria-hidden="true" />
          Browse components
        </summary>
        <AeSidebar label="Components" :sections="sidebarSections">
          <template #top>
            <AeSearch
              v-model="query"
              size="sm"
              placeholder="Filter components"
              aria-label="Filter components"
              data-component-filter
            />
          </template>
        </AeSidebar>
      </details>

      <div>
        <template v-if="activePage">
          <AeBreadcrumb class="sc-doc-breadcrumb" :items="breadcrumbs" />
          <component :is="activePage.component" />
        </template>

        <div v-else-if="slug && !alias" class="ae-card">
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

        <template v-else-if="!slug">
          <header class="sc-page-intro">
            <h1>Components</h1>
            <p class="ae-lead">
              Every component ships with parity across
              <strong>Native Helpers</strong> (<code>@applied-entropy/web</code>) and self-contained
              <strong>Vue Components</strong>
              (<code>@applied-entropy/vue</code>), rendered against shared layered
              <strong>Core Styles</strong>. Each demo shows the native HTML and the Vue usage side
              by side.
            </p>
          </header>

          <section
            v-for="group in pageGroups"
            :key="group.name"
            class="sc-category"
            :aria-labelledby="`cat-${toAnchor(group.name)}`"
          >
            <h2 :id="`cat-${toAnchor(group.name)}`">{{ group.name }}</h2>
            <ul class="sc-catalogue">
              <li v-for="page in group.pages" :key="page.slug">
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
                    <span class="ae-badge ae-badge--info">{{ tierLabel(page) }}</span>
                  </div>
                  <p class="sc-catalogue__summary">{{ page.summary }}</p>
                  <p v-if="page.components?.length" class="sc-catalogue__summary">
                    <strong>Contains:</strong>
                    {{ page.components.map((entry) => entry.name).join(" · ") }}
                  </p>
                </a>
              </li>
            </ul>
          </section>
        </template>
      </div>
    </div>
  </div>
</template>
