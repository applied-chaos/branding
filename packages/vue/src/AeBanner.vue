<script setup lang="ts">
import {
  getBannerDefaultIcon,
  getBannerDefaultLabel,
  type AeBannerTone,
  type AeIconName,
} from "@applied-entropy/core";
import { computed, useSlots, type Component } from "vue";
import AeIcon from "./AeIcon.vue";
import { useLinkComponent } from "./composables/useLinkComponent.js";

export interface AeBannerProps {
  tone?: AeBannerTone;
  title?: string;
  icon?: (AeIconName & string) | false;
  label?: string;
  inline?: boolean;
  dismissible?: boolean;
  dismissLabel?: string;
  linkLabel?: string;
  linkHref?: string;
  linkTo?: string | Record<string, unknown>;
}

const props = withDefaults(defineProps<AeBannerProps>(), {
  tone: "info",
  title: undefined,
  icon: undefined,
  label: undefined,
  inline: false,
  dismissible: false,
  dismissLabel: "Dismiss",
  linkLabel: undefined,
  linkHref: undefined,
  linkTo: undefined,
});

const emit = defineEmits<{
  dismiss: [];
}>();

const dismissed = defineModel<boolean>("dismissed", { default: false });

const slots = useSlots();
const linkComponent = useLinkComponent();

const resolvedIcon = computed<AeIconName | null>(() => {
  if (props.icon === false) {
    return null;
  }
  return props.icon ?? getBannerDefaultIcon(props.tone);
});

const role = computed(() => (props.inline ? "note" : "region"));
const ariaLabel = computed(() =>
  props.inline ? props.label : (props.label ?? getBannerDefaultLabel(props.tone)),
);

const classes = computed(() => ["ae-banner", `ae-banner--${props.tone}`]);

const hasLink = computed(
  () => Boolean(props.linkLabel) && (props.linkHref !== undefined || props.linkTo !== undefined),
);

const linkTag = computed<string | Component>(() =>
  props.linkTo !== undefined ? linkComponent.value : "a",
);

const linkBindings = computed(() => {
  if (props.linkTo !== undefined) {
    return {
      to: props.linkTo,
      ...(linkComponent.value === "a" && typeof props.linkTo === "string"
        ? { href: props.linkTo }
        : {}),
    };
  }
  return { href: props.linkHref };
});

function handleDismiss(): void {
  dismissed.value = true;
  emit("dismiss");
}
</script>

<template>
  <div v-if="!dismissed" :class="classes" :role="role" :aria-label="ariaLabel">
    <div class="ae-banner__inner">
      <slot name="icon">
        <AeIcon v-if="resolvedIcon" :name="resolvedIcon" class="ae-banner__icon" />
      </slot>
      <p class="ae-banner__text">
        <strong v-if="title">{{ title }}</strong>
        <template v-if="title && slots.default">{{ " " }}</template>
        <slot />
      </p>
      <slot name="link">
        <component :is="linkTag" v-if="hasLink" class="ae-banner__link" v-bind="linkBindings">
          {{ linkLabel }}
        </component>
      </slot>
      <div v-if="slots.actions" class="ae-banner__actions">
        <slot name="actions" />
      </div>
      <button
        v-if="dismissible"
        class="ae-banner__close"
        type="button"
        :aria-label="dismissLabel"
        @click="handleDismiss"
      >
        <AeIcon name="x" />
      </button>
    </div>
  </div>
</template>
