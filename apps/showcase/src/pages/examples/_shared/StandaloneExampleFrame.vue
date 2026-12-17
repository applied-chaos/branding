<script setup lang="ts">
import { AeButton, useTheme } from "@applied-entropy/vue";
import { AeFooter } from "@applied-entropy/vue/content";
import { brandAssets } from "../../../lib/brandAssets.js";

export interface SiteNavLink {
  label: string;
  href: string;
  current?: boolean;
}

export interface FooterLinkItem {
  label: string;
  href: string;
}

withDefaults(
  defineProps<{
    mode?: "screen" | "flow";
    siteNavLinks?: readonly SiteNavLink[];
    footerLinks?: readonly FooterLinkItem[];
    footerThemeToggle?: boolean;
    mainClass?: string;
  }>(),
  {
    mode: "screen",
    siteNavLinks: undefined,
    footerLinks: () => [{ label: "Examples", href: "#/examples" }],
    footerThemeToggle: false,
    mainClass: undefined,
  },
);

const emit = defineEmits<{
  navigate: [path: string];
}>();

const { isDark, toggleTheme } = useTheme();

function handleLinkClick(event: MouseEvent, href: string): void {
  if (href.startsWith("#/")) {
    event.preventDefault();
    emit("navigate", href.slice(1));
  } else if (href === "#") {
    event.preventDefault();
  }
}
</script>

<template>
  <div :class="mode === 'screen' ? 'ae-screen' : 'sc-ex-page-flow'">
    <header v-if="siteNavLinks">
      <div class="ae-container">
        <nav class="ae-nav" aria-label="Site">
          <a
            class="ae-nav__brand"
            href="#/examples"
            @click="(e) => handleLinkClick(e, '#/examples')"
          >
            <img
              class="ae-logo--light"
              :src="brandAssets.lockupHorizontalLight"
              alt="Applied Entropy"
              width="196"
              height="32"
            />
            <img
              class="ae-logo--dark"
              :src="brandAssets.lockupHorizontalDark"
              alt="Applied Entropy"
              width="196"
              height="32"
            />
          </a>

          <ul class="ae-nav__links">
            <li v-for="link in siteNavLinks" :key="link.label">
              <a
                :href="link.href"
                :aria-current="link.current ? 'page' : undefined"
                @click="(e) => handleLinkClick(e, link.href)"
              >
                {{ link.label }}
              </a>
            </li>
          </ul>

          <slot name="nav-actions" />

          <AeButton
            variant="ghost"
            size="sm"
            icon-only
            :icon="isDark ? 'sun' : 'moon'"
            :aria-label="isDark ? 'Switch to light theme' : 'Switch to dark theme'"
            :aria-pressed="isDark ? 'true' : 'false'"
            @click="toggleTheme()"
          />
        </nav>
      </div>
      <hr class="ae-spectrum-rule" />
    </header>

    <main id="main" :class="mainClass" tabindex="-1">
      <slot />
    </main>

    <AeFooter
      :logo-src="brandAssets.markSmall"
      :logo-dark-src="brandAssets.markSmallReversed"
      credit-text="An Applied Entropy project"
    >
      <template #links>
        <ul class="ae-footer__links">
          <li v-for="link in footerLinks" :key="link.label">
            <a :href="link.href" @click="(e) => handleLinkClick(e, link.href)">
              {{ link.label }}
            </a>
          </li>
          <li v-if="footerThemeToggle">
            <AeButton
              variant="ghost"
              size="sm"
              icon-only
              :icon="isDark ? 'sun' : 'moon'"
              :aria-label="isDark ? 'Switch to light theme' : 'Switch to dark theme'"
              :aria-pressed="isDark ? 'true' : 'false'"
              @click="toggleTheme()"
            />
          </li>
        </ul>
      </template>
    </AeFooter>
  </div>
</template>
