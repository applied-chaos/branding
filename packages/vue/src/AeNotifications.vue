<script setup lang="ts">
import {
  attachAnchorPositioning,
  formatCount,
  formatNotificationsBellLabel,
  type AeAnchorHandle,
  type AeNotificationItem,
  type AePlacement,
} from "@applied-entropy/core";
import { computed, onBeforeUnmount, onMounted, ref, useId, useTemplateRef, watch } from "vue";
import AeIcon from "./AeIcon.vue";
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
const mode = ref<"native" | "fallback">("native");
let anchorHandle: AeAnchorHandle | null = null;
let lastTrigger: HTMLElement | null = null;

const unreadCount = computed(() => props.items.filter((item) => item.unread).length);
const formattedCount = computed(() => formatCount(unreadCount.value));
const bellAriaLabel = computed(() => formatNotificationsBellLabel(unreadCount.value, props.label));

const triggerAttrs = computed(() => ({
  popovertarget: uid,
  "aria-haspopup": "dialog" as const,
  "aria-expanded": open.value ? ("true" as const) : ("false" as const),
  "aria-label": bellAriaLabel.value,
}));

function resolveTrigger(): HTMLElement | null {
  const host = hostRef.value;
  if (!host) {
    return null;
  }
  const byTarget = host.querySelector<HTMLElement>(`[popovertarget="${uid}"]`);
  if (byTarget) {
    return byTarget;
  }
  for (const child of host.children) {
    if (child instanceof HTMLElement && child !== panelRef.value) {
      return child;
    }
  }
  return null;
}

function attachAnchor(): void {
  anchorHandle?.destroy();
  anchorHandle = null;
  const trigger = resolveTrigger();
  const panel = panelRef.value;
  if (!trigger || !panel) {
    return;
  }
  anchorHandle = attachAnchorPositioning(trigger, panel, {
    placement: props.placement,
    offset: props.offset,
    margin: props.margin,
    forceFallback: props.forceFallback,
  });
  mode.value = anchorHandle.mode;
}

function syncPopoverState(nextOpen: boolean): void {
  const panel = panelRef.value;
  if (!panel || typeof panel.showPopover !== "function") {
    return;
  }
  const currentlyOpen = panel.matches(":popover-open");
  if (nextOpen && !currentlyOpen) {
    const active = document.activeElement;
    lastTrigger =
      active instanceof HTMLElement &&
      active !== document.body &&
      active !== document.documentElement &&
      !panel.contains(active)
        ? active
        : resolveTrigger();
    panel.showPopover();
    anchorHandle?.update({
      placement: props.placement,
      offset: props.offset,
      margin: props.margin,
    });
  } else if (!nextOpen && currentlyOpen) {
    panel.hidePopover();
  }
}

function show(): void {
  open.value = true;
}

function hide(): void {
  open.value = false;
}

function toggle(): void {
  open.value = !open.value;
}

function handleBeforeToggle(event: Event): void {
  if ("newState" in event) {
    const nextOpen = (event as ToggleEvent).newState === "open";
    if (nextOpen && !lastTrigger) {
      const active = document.activeElement;
      lastTrigger =
        active instanceof HTMLElement &&
        active !== document.body &&
        active !== document.documentElement &&
        !panelRef.value?.contains(active)
          ? active
          : resolveTrigger();
    }
    if (open.value !== nextOpen) {
      open.value = nextOpen;
    }
  }
}

function handleToggle(event: Event): void {
  const panel = panelRef.value;
  const nextOpen =
    "newState" in event
      ? (event as ToggleEvent).newState === "open"
      : Boolean(panel?.matches(":popover-open"));
  if (open.value !== nextOpen) {
    open.value = nextOpen;
  }
  if (nextOpen) {
    anchorHandle?.update({
      placement: props.placement,
      offset: props.offset,
      margin: props.margin,
    });
    panel?.querySelector<HTMLElement>("[autofocus]")?.focus();
  } else if (
    lastTrigger &&
    lastTrigger.isConnected &&
    (document.activeElement === document.body || document.activeElement === null)
  ) {
    lastTrigger.focus();
    lastTrigger = null;
  }
}

watch(open, (nextOpen) => {
  syncPopoverState(nextOpen);
});

watch(
  () => [props.placement, props.offset, props.margin, props.forceFallback] as const,
  () => {
    attachAnchor();
    if (open.value) {
      anchorHandle?.update({
        placement: props.placement,
        offset: props.offset,
        margin: props.margin,
      });
    }
  },
);

onMounted(() => {
  attachAnchor();
  if (open.value) {
    syncPopoverState(true);
  }
});

onBeforeUnmount(() => {
  anchorHandle?.destroy();
  anchorHandle = null;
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
