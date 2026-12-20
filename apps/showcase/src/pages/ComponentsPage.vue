<script setup lang="ts">
import {
  AeBreadcrumb,
  AeSearch,
  AeSidebar,
  type AeBreadcrumbItem,
  type AeSidebarSection,
} from "@applied-entropy/vue";
import { computed, nextTick, onBeforeUnmount, onMounted, provide, ref, watch } from "vue";
import {
  DOC_FOCUS_KEY,
  componentNavGroups,
  resolveComponentRoute,
  toAnchor,
  type ComponentDoc,
} from "../registry/components.js";

const props = defineProps<{
  slug: string | null;
  sectionAnchor?: string | null;
}>();

const emit = defineEmits<{
  navigate: [path: string, sectionAnchor?: string | null, replace?: boolean];
}>();

const query = ref("");
const navOpen = ref(true);
let wideQuery: MediaQueryList | undefined;

const resolved = computed(() =>
  props.slug ? resolveComponentRoute(props.slug, props.sectionAnchor ?? null) : undefined,
);
const activeDoc = computed(() => (resolved.value?.redirect ? undefined : resolved.value?.doc));
provide(DOC_FOCUS_KEY, activeDoc);

function tierLabel(doc: ComponentDoc): string {
  if (doc.page.tier === "specialist") return "Specialist";
  return doc.page.subpath ? `Tier 2 · ${doc.page.subpath}` : `Tier ${doc.page.tier}`;
}

const sidebarSections = computed<AeSidebarSection[]>(() => {
  const needle = query.value.trim().toLowerCase();
  return componentNavGroups()
    .map((group) => {
      const items = group.docs
        .filter((doc) => `${doc.name} ${group.name}`.toLowerCase().includes(needle))
        .map((doc) => ({
          id: doc.slug,
          label: doc.name,
          href: `#/components/${doc.slug}`,
          current: doc === activeDoc.value,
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

const breadcrumbs = computed<AeBreadcrumbItem[]>(() =>
  activeDoc.value
    ? [
        { label: "Components", href: "#/components" },
        { label: activeDoc.value.category },
        { label: activeDoc.value.name, current: true },
      ]
    : [],
);

function settle(): void {
  if (resolved.value?.redirect) {
    emit("navigate", `/components/${resolved.value.doc.slug}`, null, true);
    return;
  }
  void nextTick(() => {
    const target = props.sectionAnchor ? document.getElementById(props.sectionAnchor) : null;
    if (target) target.scrollIntoView({ block: "start" });
    else window.scrollTo({ top: 0 });
  });
}

watch(
  () => [props.slug, props.sectionAnchor] as const,
  () => {
    if (wideQuery && !wideQuery.matches) navOpen.value = false;
    settle();
  },
);

function syncWide(): void {
  navOpen.value = wideQuery?.matches ?? true;
}

onMounted(() => {
  wideQuery = window.matchMedia("(width >= 1000px)");
  syncWide();
  wideQuery.addEventListener("change", syncWide);
  if (resolved.value?.redirect || props.sectionAnchor) settle();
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
        <template v-if="activeDoc">
          <AeBreadcrumb class="sc-doc-breadcrumb" :items="breadcrumbs" />
          <component :is="activeDoc.page.component" :key="activeDoc.slug" />
        </template>

        <div v-else-if="slug && !resolved" class="ae-card">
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
              <strong>Core Styles</strong>. Each page shows the native HTML and the Vue usage side
              by side.
            </p>
          </header>

          <section
            v-for="group in componentNavGroups()"
            :key="group.name"
            class="sc-category"
            :aria-labelledby="`cat-${toAnchor(group.name)}`"
          >
            <h2 :id="`cat-${toAnchor(group.name)}`">{{ group.name }}</h2>
            <ul class="sc-catalogue">
              <li v-for="doc in group.docs" :key="doc.slug">
                <a
                  class="sc-catalogue__card"
                  :href="`#/components/${doc.slug}`"
                  @click.prevent="emit('navigate', `/components/${doc.slug}`)"
                >
                  <div class="sc-catalogue__head">
                    <span class="sc-catalogue__title">
                      <i class="ae-i" :class="`ae-i-${doc.page.icon}`" aria-hidden="true" />
                      {{ doc.name }}
                    </span>
                    <span class="ae-badge ae-badge--info">{{ tierLabel(doc) }}</span>
                  </div>
                </a>
              </li>
            </ul>
          </section>
        </template>
      </div>
    </div>
  </div>
</template>
