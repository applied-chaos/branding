<script setup lang="ts">
import { computed, useSlots } from "vue";
import { useLinkComponent } from "../composables/useLinkComponent.js";

export type AeFooterVariant = "compact" | "studio";

export interface AeFooterLink {
  label: string;
  href?: string;
  to?: string | Record<string, unknown>;
}

export interface AeFooterProps {
  variant?: AeFooterVariant;
  ink?: boolean;
  creditText?: string;
  creditHref?: string;
  logoSrc?: string;
  logoDarkSrc?: string;
  logoAlt?: string;
  tagline?: string;
  copyright?: string;
  links?: readonly AeFooterLink[];
}

const props = withDefaults(defineProps<AeFooterProps>(), {
  variant: "compact",
  ink: false,
  creditText: "An Applied Entropy project",
  creditHref: "https://appliedentropy.dev",
  logoSrc: undefined,
  logoDarkSrc: undefined,
  logoAlt: "Applied Entropy",
  tagline: undefined,
  copyright: undefined,
  links: () => [],
});

const slots = useSlots();
const linkComponent = useLinkComponent();

const classes = computed(() => ["ae-footer", props.ink ? "ae-footer--ink" : undefined]);

function resolveLinkTag(link: AeFooterLink) {
  return link.to !== undefined ? linkComponent.value : "a";
}

function resolveLinkBindings(link: AeFooterLink) {
  if (link.to !== undefined) {
    return {
      to: link.to,
      ...(linkComponent.value === "a" && typeof link.to === "string" ? { href: link.to } : {}),
    };
  }
  return { href: link.href ?? "#" };
}
</script>

<template>
  <footer :class="classes">
    <div class="ae-container">
      <template v-if="variant === 'studio'">
        <div class="ae-footer__main">
          <div class="ae-footer__brand">
            <slot name="brand">
              <a v-if="logoSrc || logoDarkSrc" :href="creditHref">
                <img
                  v-if="logoSrc && !ink"
                  :class="{ 'ae-logo--light': Boolean(logoDarkSrc) }"
                  :src="logoSrc"
                  :alt="logoAlt"
                />
                <img
                  v-if="logoDarkSrc"
                  :class="{ 'ae-logo--dark': !ink && Boolean(logoSrc) }"
                  :src="logoDarkSrc"
                  :alt="logoAlt"
                />
              </a>
            </slot>
            <p v-if="tagline" class="ae-footer__tagline">{{ tagline }}</p>
          </div>
          <slot name="links">
            <ul v-if="links.length > 0" class="ae-footer__links">
              <li v-for="link in links" :key="link.label">
                <component :is="resolveLinkTag(link)" v-bind="resolveLinkBindings(link)">
                  {{ link.label }}
                </component>
              </li>
            </ul>
          </slot>
        </div>
        <div v-if="copyright || slots.default" class="ae-footer__row">
          <span v-if="copyright">{{ copyright }}</span>
          <slot />
        </div>
      </template>

      <div v-else class="ae-footer__row">
        <slot name="credit">
          <a class="ae-footer__credit" :href="creditHref">
            <img
              v-if="logoSrc && !ink"
              :class="{ 'ae-logo--light': Boolean(logoDarkSrc) }"
              :src="logoSrc"
              alt=""
              aria-hidden="true"
            />
            <img
              v-if="logoDarkSrc"
              :class="{ 'ae-logo--dark': !ink && Boolean(logoSrc) }"
              :src="logoDarkSrc"
              alt=""
              aria-hidden="true"
            />
            <span>{{ creditText }}</span>
          </a>
        </slot>
        <slot name="links">
          <ul v-if="links.length > 0" class="ae-footer__links">
            <li v-for="link in links" :key="link.label">
              <component :is="resolveLinkTag(link)" v-bind="resolveLinkBindings(link)">
                {{ link.label }}
              </component>
            </li>
          </ul>
        </slot>
        <span v-if="copyright">{{ copyright }}</span>
        <slot />
      </div>
    </div>
  </footer>
</template>
