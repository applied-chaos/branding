<script setup lang="ts">
import type { AeTone } from "@applied-entropy/core";
import { computed, useSlots, type Component } from "vue";
import AeIcon from "./AeIcon.vue";
import { useLinkComponent } from "./composables/useLinkComponent.js";

export interface AeCardProps {
  title?: string;
  /** Each string of an array is its own line. */
  subtitle?: string | readonly string[];
  headingTag?: "h2" | "h3" | "h4" | "h5" | "h6" | "p" | "div";
  tone?: AeTone;
  flush?: boolean;
  href?: string;
  to?: string | Record<string, unknown>;
  as?: string | Component;
  actionsLabel?: string;
  moreLabel?: string;
  moreAriaLabel?: string;
  moreHref?: string;
  moreTo?: string | Record<string, unknown>;
  footerHref?: string;
  footerTo?: string | Record<string, unknown>;
  showArrow?: boolean;
}

const props = withDefaults(defineProps<AeCardProps>(), {
  title: undefined,
  subtitle: undefined,
  headingTag: "h3",
  tone: "neutral",
  flush: false,
  href: undefined,
  to: undefined,
  as: undefined,
  actionsLabel: undefined,
  moreLabel: undefined,
  moreAriaLabel: undefined,
  moreHref: undefined,
  moreTo: undefined,
  footerHref: undefined,
  footerTo: undefined,
  showArrow: undefined,
});

const slots = useSlots();
const linkComponent = useLinkComponent();

const isRouterLink = computed(() => props.to !== undefined);
const isLinkCard = computed(() => props.href !== undefined || props.to !== undefined);

const rootTag = computed<string | Component>(() => {
  if (props.as) {
    return props.as;
  }
  if (isRouterLink.value) {
    return linkComponent.value;
  }
  if (props.href !== undefined) {
    return "a";
  }
  return "article";
});

const rootBindings = computed(() => {
  const attrs: Record<string, unknown> = {};
  if (isRouterLink.value) {
    attrs.to = props.to;
    if (linkComponent.value === "a" && typeof props.to === "string") {
      attrs.href = props.to;
    }
  } else if (props.href !== undefined) {
    attrs.href = props.href;
  }
  return attrs;
});

const classes = computed(() => [
  "ae-card",
  props.flush ? "ae-card--flush" : undefined,
  props.tone !== "neutral" ? `ae-card--${props.tone}` : undefined,
]);

const hasMoreLink = computed(
  () => Boolean(props.moreLabel) && (props.moreHref !== undefined || props.moreTo !== undefined),
);

const moreTag = computed<string | Component>(() =>
  props.moreTo !== undefined ? linkComponent.value : "a",
);

const moreBindings = computed(() => {
  if (props.moreTo !== undefined) {
    return {
      to: props.moreTo,
      ...(linkComponent.value === "a" && typeof props.moreTo === "string"
        ? { href: props.moreTo }
        : {}),
    };
  }
  return { href: props.moreHref };
});

const hasFooterLink = computed(
  () => props.footerHref !== undefined || props.footerTo !== undefined,
);

const footerTag = computed<string | Component>(() => {
  if (props.footerTo !== undefined) {
    return linkComponent.value;
  }
  if (props.footerHref !== undefined) {
    return "a";
  }
  return "footer";
});

const footerBindings = computed(() => {
  if (props.footerTo !== undefined) {
    return {
      to: props.footerTo,
      ...(linkComponent.value === "a" && typeof props.footerTo === "string"
        ? { href: props.footerTo }
        : {}),
    };
  }
  if (props.footerHref !== undefined) {
    return { href: props.footerHref };
  }
  return {};
});

const shouldShowArrow = computed(() =>
  props.showArrow !== undefined ? props.showArrow : isLinkCard.value && Boolean(props.title),
);

const subtitles = computed<readonly string[]>(() =>
  [props.subtitle ?? []].flat().filter((line) => line !== ""),
);
const hasTitle = computed(() => Boolean(props.title || slots.title));
const wrapsHeading = computed(
  () => subtitles.value.length > 1 || (hasTitle.value && subtitles.value.length === 1),
);

const hasHeader = computed(() =>
  Boolean(
    slots.header ||
    hasTitle.value ||
    subtitles.value.length ||
    slots.actions ||
    hasMoreLink.value ||
    shouldShowArrow.value,
  ),
);
</script>

<template>
  <component :is="rootTag" :class="classes" v-bind="rootBindings">
    <header v-if="hasHeader" class="ae-card__header">
      <slot name="header">
        <div v-if="wrapsHeading">
          <component :is="headingTag" v-if="hasTitle" class="ae-card__title">
            <slot name="title">{{ title }}</slot>
          </component>
          <p v-for="line in subtitles" :key="line" class="ae-card__subtitle">{{ line }}</p>
        </div>
        <component :is="headingTag" v-else-if="hasTitle" class="ae-card__title">
          <slot name="title">{{ title }}</slot>
        </component>
        <p v-else-if="subtitles.length" class="ae-card__subtitle">{{ subtitles[0] }}</p>
        <div
          v-if="slots.actions || hasMoreLink"
          class="ae-card__actions"
          :role="actionsLabel ? 'group' : undefined"
          :aria-label="actionsLabel"
        >
          <component
            :is="moreTag"
            v-if="hasMoreLink"
            class="ae-card__more"
            :aria-label="moreAriaLabel"
            v-bind="moreBindings"
          >
            {{ moreLabel }}<AeIcon name="chevron-right" size="sm" />
          </component>
          <slot name="actions" />
        </div>
        <AeIcon v-if="shouldShowArrow" name="arrow-up-right" class="ae-card__arrow" />
      </slot>
    </header>
    <div v-if="slots.default" class="ae-card__body">
      <slot />
    </div>
    <component :is="footerTag" v-if="slots.footer" class="ae-card__footer" v-bind="footerBindings">
      <slot name="footer" />
      <AeIcon v-if="hasFooterLink" name="chevron-right" size="sm" />
    </component>
  </component>
</template>
