<script setup lang="ts">
import {
  getAlertDefaultIcon,
  getAlertRole,
  type AeAlertTone,
  type AeIconName,
} from "@applied-entropy/core";
import { computed, useSlots, type Component } from "vue";
import AeIcon from "./AeIcon.vue";
import { useLinkComponent } from "./composables/useLinkComponent.js";

export interface AeAlertProps {
  tone?: AeAlertTone;
  title?: string;
  icon?: (AeIconName & string) | false;
  dismissible?: boolean;
  dismissLabel?: string;
  assertive?: boolean;
  stacked?: boolean;
  compact?: boolean;
  linkLabel?: string;
  linkHref?: string;
  linkTo?: string | Record<string, unknown>;
}

const props = withDefaults(defineProps<AeAlertProps>(), {
  tone: "info",
  title: undefined,
  icon: undefined,
  dismissible: false,
  dismissLabel: "Dismiss",
  assertive: false,
  stacked: false,
  compact: false,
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
  return props.icon ?? getAlertDefaultIcon(props.tone);
});

const role = computed(() => getAlertRole(props.tone, props.assertive));

const classes = computed(() => [
  "ae-alert",
  `ae-alert--${props.tone}`,
  props.stacked ? "ae-alert--stacked" : undefined,
  props.compact ? "ae-alert--compact" : undefined,
]);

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
  <div v-if="!dismissed" :class="classes" :role="role">
    <slot name="icon">
      <AeIcon v-if="resolvedIcon" :name="resolvedIcon" class="ae-alert__icon" />
    </slot>
    <div class="ae-alert__body">
      <strong v-if="title">{{ title }}</strong>
      <p v-if="slots.default"><slot /></p>
    </div>
    <slot name="link">
      <component :is="linkTag" v-if="hasLink" class="ae-alert__link" v-bind="linkBindings">
        {{ linkLabel }}
      </component>
    </slot>
    <div v-if="slots.actions" class="ae-alert__actions">
      <slot name="actions" />
    </div>
    <button
      v-if="dismissible"
      class="ae-alert__close"
      type="button"
      :aria-label="dismissLabel"
      @click="handleDismiss"
    >
      <AeIcon name="x" />
    </button>
  </div>
</template>
