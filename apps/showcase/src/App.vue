<script setup lang="ts">
import { AeNavbar, AeToasts, useTheme } from "@applied-entropy/vue";
import { computed, ref } from "vue";
import { brandAssets } from "./lib/brandAssets.js";
import BrandBoardPage from "./pages/BrandBoardPage.vue";
import BrandGuidelinesPage from "./pages/BrandGuidelinesPage.vue";
import ComponentsPage from "./pages/ComponentsPage.vue";
import ExamplesPage from "./pages/ExamplesPage.vue";
import FoundationsPage from "./pages/FoundationsPage.vue";
import PlatformKitsPage from "./pages/PlatformKitsPage.vue";
import { findExamplePage } from "./registry/examples.js";
import { SHOWCASE_NAV, useShowcaseRoute } from "./router/index.js";

const { route, navigate } = useShowcaseRoute();
const { isDark, toggleTheme } = useTheme();

const activeFullPageExample = computed(() => {
  if (route.value.section !== "examples" || !route.value.slug) {
    return undefined;
  }
  const page = findExamplePage(route.value.slug);
  return page?.fullPage ? page : undefined;
});

const menuOpen = ref(false);

function handleNavClick(href: string): void {
  menuOpen.value = false;
  navigate(href.replace(/^#/, ""));
}
</script>

<template>
  <div v-if="activeFullPageExample" class="sc-fullpage-host" data-example-fullpage>
    <div class="sc-example-bar" role="region" aria-label="Showcase preview">
      <a
        class="ae-btn ae-btn--ghost ae-btn--sm"
        href="#/examples"
        @click.prevent="navigate('/examples')"
      >
        <i class="ae-i ae-i-arrow-left ae-i--sm" aria-hidden="true" />
        All examples
      </a>
      <span class="sc-example-bar__meta">
        <strong class="sc-example-bar__title">{{ activeFullPageExample.title }}</strong>
        <span class="ae-badge">{{ activeFullPageExample.category }}</span>
      </span>
      <div class="sc-example-bar__actions">
        <button
          type="button"
          class="ae-btn ae-btn--ghost ae-btn--sm"
          data-shell-theme-toggle
          :aria-pressed="isDark ? 'true' : 'false'"
          :aria-label="isDark ? 'Switch to light theme' : 'Switch to dark theme'"
          @click="toggleTheme()"
        >
          <i class="ae-i ae-i--sm" :class="isDark ? 'ae-i-sun' : 'ae-i-moon'" aria-hidden="true" />
          <span>{{ isDark ? "Light" : "Dark" }}</span>
        </button>
      </div>
    </div>

    <div class="sc-fullpage-canvas">
      <component
        :is="activeFullPageExample.component"
        @navigate="(path: string) => navigate(path)"
      />
    </div>
    <AeToasts />
  </div>

  <div v-else class="sc-shell">
    <a class="ae-skip-link" href="#main">Skip to content</a>

    <AeNavbar v-model:open="menuOpen" sticky spectrum brand-href="#/brand-board">
      <template #brand>
        <img
          class="ae-logo--light"
          :src="brandAssets.lockupHorizontalLight"
          alt="Applied Entropy"
          width="184"
          height="30"
        />
        <img
          class="ae-logo--dark"
          :src="brandAssets.lockupHorizontalDark"
          alt="Applied Entropy"
          width="184"
          height="30"
        />
      </template>
      <template #links>
        <ul class="ae-navbar__links">
          <li v-for="item in SHOWCASE_NAV" :key="item.section">
            <a
              :href="item.href"
              :aria-current="route.section === item.section ? 'page' : undefined"
              @click.prevent="handleNavClick(item.href)"
            >
              {{ item.label }}
            </a>
          </li>
        </ul>
      </template>
      <template #actions>
        <button
          type="button"
          class="ae-btn ae-btn--ghost ae-btn--sm"
          data-shell-theme-toggle
          :aria-pressed="isDark ? 'true' : 'false'"
          :aria-label="isDark ? 'Switch to light theme' : 'Switch to dark theme'"
          @click="toggleTheme()"
        >
          <i class="ae-i ae-i--sm" :class="isDark ? 'ae-i-sun' : 'ae-i-moon'" aria-hidden="true" />
          <span>{{ isDark ? "Light" : "Dark" }}</span>
        </button>
      </template>
    </AeNavbar>

    <main id="main" class="sc-main" tabindex="-1">
      <BrandBoardPage
        v-if="route.section === 'brand-board'"
        @navigate="(path, anchor) => navigate(path, anchor)"
      />
      <BrandGuidelinesPage
        v-else-if="route.section === 'guidelines'"
        :section-anchor="route.sectionAnchor"
        @navigate="(path, anchor) => navigate(path, anchor)"
      />
      <FoundationsPage v-else-if="route.section === 'foundations'" />
      <ComponentsPage
        v-else-if="route.section === 'components'"
        :slug="route.slug"
        :section-anchor="route.sectionAnchor"
        @navigate="(path, anchor, replace) => navigate(path, anchor, replace)"
      />
      <ExamplesPage
        v-else-if="route.section === 'examples'"
        :slug="route.slug"
        @navigate="(path) => navigate(path)"
      />
      <PlatformKitsPage v-else-if="route.section === 'platform-kits'" />
    </main>

    <footer class="ae-footer">
      <div class="ae-container ae-footer__row">
        <a class="ae-footer__credit" href="https://appliedentropy.dev">
          <img class="ae-logo--light" :src="brandAssets.markSmall" alt="" width="20" height="24" />
          <img
            class="ae-logo--dark"
            :src="brandAssets.markSmallReversed"
            alt=""
            width="20"
            height="24"
          />
          <span>An Applied Entropy project</span>
        </a>

        <ul class="ae-footer__links">
          <li>
            <a href="#/guidelines" @click.prevent="navigate('/guidelines')">Guidelines</a>
          </li>
          <li>
            <a href="#/foundations" @click.prevent="navigate('/foundations')">Foundations</a>
          </li>
          <li>
            <a href="#/components" @click.prevent="navigate('/components')">Components</a>
          </li>
          <li>
            <a href="./llms.txt">llms.txt</a>
          </li>
          <li>
            <a href="https://github.com/applied-chaos/branding">GitHub</a>
          </li>
        </ul>

        <span>© 2026 Applied Entropy · MIT licence</span>
      </div>
    </footer>
    <AeToasts />
  </div>
</template>
