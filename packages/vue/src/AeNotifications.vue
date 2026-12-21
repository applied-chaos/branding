<script setup lang="ts">
import {
  formatCount,
  formatNotificationsBellLabel,
  type AeNotificationItem,
  type AePlacement,
} from "@applied-entropy/core";
import { computed, useId, useTemplateRef } from "vue";
import AeIcon from "./AeIcon.vue";
import { useAnchoredPopover } from "./composables/useAnchoredPopover.js";
import { useLinkComponent } from "./composables/useLinkComponent.js";

export interface AeNotificationsProps {
  items?: readonly AeNotificationItem[];
  title?: string;
  label?: string;
  markAllLabel?: string;
  emptyTitle?: string;
  emptyDescription?: string;
  footerLabel?: string;
  footerHref?: string;
  footerTo?: string | Record<string, unknown>;
  placement?: AePlacement;
  offset?: number;
  margin?: number;
  forceFallback?: boolean;
  popover?: "auto" | "manual";
}

const props = withDefaults(defineProps<AeNotificationsProps>(), {
  items: () => [],
  title: "Notifications",
  label: "Notifications",
  markAllLabel: "Mark all as read",
  emptyTitle: "You are all caught up",
  emptyDescription: "New activity and alerts appear here.",
  footerLabel: undefined,
  footerHref: undefined,
  footerTo: undefined,
  placement: "bottom-end",
  offset: 6,
  margin: 8,
  forceFallback: false,
  popover: "auto",
});

const open = defineModel<boolean>("open", { default: false });

const emit = defineEmits<{
  select: [item: AeNotificationItem];
  markAllRead: [];
  footerClick: [];
}>();

const hostRef = useTemplateRef<HTMLElement>("host");
const panelRef = useTemplateRef<HTMLElement>("panelEl");
const uid = useId();
const linkComponent = useLinkComponent();

const unreadCount = computed(() => props.items.filter((item) => item.unread).length);
const formattedCount = computed(() => formatCount(unreadCount.value));
const bellAriaLabel = computed(() => formatNotificationsBellLabel(unreadCount.value, props.label));

const triggerAttrs = computed(() => ({
  popovertarget: uid,
  "data-ae-vue": "",
  "aria-haspopup": "dialog" as const,
  "aria-expanded": open.value ? ("true" as const) : ("false" as const),
  "aria-label": bellAriaLabel.value,
}));

const { mode, show, hide, toggle, handleBeforeToggle, handleToggle } = useAnchoredPopover({
  hostRef,
  popoverRef: panelRef,
  open,
  uid,
  placement: () => props.placement,
  offset: () => props.offset,
  margin: () => props.margin,
  forceFallback: () => props.forceFallback,
  onOpen: (panel) => {
    panel?.querySelector<HTMLElement>("[autofocus]")?.focus();
  },
});

defineExpose({
  open: show,
  close: hide,
  toggle,
  mode,
});
</script>

<template>
  <span ref="host" class="ae-notifications-host">
    <slot
      :id="uid"
      name="trigger"
      :open="open"
      :unread-count="unreadCount"
      :toggle="toggle"
      :attrs="triggerAttrs"
    >
      <button
        class="ae-btn ae-btn--ghost ae-btn--icon ae-notifications__bell"
        type="button"
        v-bind="triggerAttrs"
      >
        <AeIcon name="bell" />
        <span v-if="unreadCount > 0" class="ae-notifications__count" aria-hidden="true">
          {{ formattedCount }}
        </span>
      </button>
    </slot>

    <div
      :id="uid"
      ref="panelEl"
      class="ae-notifications"
      :popover="popover"
      role="dialog"
      :aria-label="label"
      @beforetoggle="handleBeforeToggle"
      @toggle="handleToggle"
    >
      <div class="ae-notifications__header">
        <h2 class="ae-notifications__title">{{ title }}</h2>
        <button
          class="ae-btn ae-btn--quiet ae-btn--sm"
          type="button"
          :disabled="unreadCount === 0"
          @click="emit('markAllRead')"
        >
          {{ markAllLabel }}
        </button>
      </div>

      <ul v-if="items.length > 0" class="ae-notifications__list">
        <li v-for="item in items" :key="item.id">
          <component
            :is="item.to ? linkComponent : item.href ? 'a' : 'button'"
            class="ae-notifications__item"
            :type="!item.to && !item.href ? 'button' : undefined"
            :href="!item.to && item.href ? item.href : undefined"
            :to="item.to"
            :data-unread="item.unread ? '' : undefined"
            @click="emit('select', item)"
          >
            <span class="ae-notifications__text">
              <strong>{{ item.title }}</strong>
              <span>{{ item.time }}</span>
            </span>
          </component>
        </li>
      </ul>

      <div v-else class="ae-notifications__empty">
        <slot name="empty">
          <AeIcon name="bell-off" size="lg" />
          <strong>{{ emptyTitle }}</strong>
          <p v-if="emptyDescription">{{ emptyDescription }}</p>
        </slot>
      </div>

      <div v-if="$slots.footer || footerLabel" class="ae-notifications__footer">
        <slot name="footer" :close="hide">
          <component
            :is="footerTo ? linkComponent : footerHref ? 'a' : 'button'"
            :type="!footerTo && !footerHref ? 'button' : undefined"
            :href="!footerTo && footerHref ? footerHref : undefined"
            :to="footerTo"
            @click="
              emit('footerClick');
              hide();
            "
          >
            {{ footerLabel }}
          </component>
        </slot>
      </div>
    </div>
  </span>
</template>
