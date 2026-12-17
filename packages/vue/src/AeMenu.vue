<script setup lang="ts">
import {
  attachAnchorPositioning,
  createTypeAheadMatcher,
  findNextEnabledIndex,
  type AeAnchorHandle,
  type AeIconName,
  type AePlacement,
} from "@applied-entropy/core";
import { computed, onBeforeUnmount, onMounted, ref, useId, useTemplateRef, watch } from "vue";
import AeIcon from "./AeIcon.vue";
import { useLinkComponent } from "./composables/useLinkComponent.js";

export interface AeMenuHeaderEntry {
  type: "header";
  id?: string;
  label: string;
}

export interface AeMenuDividerEntry {
  type: "divider";
  id?: string;
}

export interface AeMenuItemEntry {
  type: "item";
  id: string;
  label: string;
  icon?: AeIconName;
  shortcut?: string;
  danger?: boolean;
  disabled?: boolean;
  href?: string;
  to?: string | Record<string, unknown>;
  role?: "menuitem" | "menuitemcheckbox" | "menuitemradio";
  group?: string;
  checked?: boolean;
}

export type AeMenuEntry = AeMenuHeaderEntry | AeMenuDividerEntry | AeMenuItemEntry;

export interface AeMenuProps {
  items?: readonly AeMenuEntry[];
  label: string;
  placement?: AePlacement;
  end?: boolean;
  offset?: number;
  margin?: number;
  forceFallback?: boolean;
  popover?: "auto" | "manual";
}

const props = withDefaults(defineProps<AeMenuProps>(), {
  items: () => [],
  placement: undefined,
  end: false,
  offset: 6,
  margin: 8,
  forceFallback: false,
  popover: "auto",
});

const open = defineModel<boolean>("open", { default: false });

const emit = defineEmits<{
  select: [id: string];
  toggleItem: [id: string, checked: boolean];
}>();

const hostRef = useTemplateRef<HTMLElement>("host");
const menuRef = useTemplateRef<HTMLElement>("menuEl");
const uid = useId();
const linkComponent = useLinkComponent();
const mode = ref<"native" | "fallback">("native");
const typeAhead = createTypeAheadMatcher();
let anchorHandle: AeAnchorHandle | null = null;
let lastTrigger: HTMLElement | null = null;

const resolvedPlacement = computed<AePlacement>(() => {
  if (props.placement) {
    return props.placement;
  }
  return props.end ? "bottom-end" : "bottom-start";
});

const menuClasses = computed(() => [
  "ae-menu",
  resolvedPlacement.value.startsWith("top") ? "ae-menu--top" : undefined,
  resolvedPlacement.value.endsWith("end") ? "ae-menu--end" : undefined,
]);

const triggerAttrs = computed(() => ({
  popovertarget: uid,
  "aria-haspopup": "menu" as const,
  "aria-expanded": open.value ? ("true" as const) : ("false" as const),
}));

function resolveItemRole(item: AeMenuItemEntry): "menuitem" | "menuitemcheckbox" | "menuitemradio" {
  if (item.role) {
    return item.role;
  }
  if (item.checked !== undefined) {
    return item.group !== undefined ? "menuitemradio" : "menuitemcheckbox";
  }
  return "menuitem";
}

function getMenuItems(): HTMLElement[] {
  const menu = menuRef.value;
  if (!menu) {
    return [];
  }
  return Array.from(menu.querySelectorAll<HTMLElement>('[role^="menuitem"]:not([hidden])'));
}

function isElementDisabled(el: HTMLElement): boolean {
  return (
    el.getAttribute("aria-disabled") === "true" || (el instanceof HTMLButtonElement && el.disabled)
  );
}

function focusFirstEnabled(): void {
  const first = getMenuItems().find((el) => !isElementDisabled(el));
  first?.focus();
}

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
    if (child instanceof HTMLElement && child !== menuRef.value) {
      return child;
    }
  }
  return null;
}

function attachAnchor(): void {
  anchorHandle?.destroy();
  anchorHandle = null;
  const trigger = resolveTrigger();
  const menu = menuRef.value;
  if (!trigger || !menu) {
    return;
  }
  anchorHandle = attachAnchorPositioning(trigger, menu, {
    placement: resolvedPlacement.value,
    offset: props.offset,
    margin: props.margin,
    forceFallback: props.forceFallback,
  });
  mode.value = anchorHandle.mode;
}

function syncPopoverState(nextOpen: boolean): void {
  const menu = menuRef.value;
  if (!menu || typeof menu.showPopover !== "function") {
    return;
  }
  const currentlyOpen = menu.matches(":popover-open");
  if (nextOpen && !currentlyOpen) {
    const active = document.activeElement;
    lastTrigger =
      active instanceof HTMLElement &&
      active !== document.body &&
      active !== document.documentElement &&
      !menu.contains(active)
        ? active
        : resolveTrigger();
    menu.showPopover();
    anchorHandle?.update({
      placement: resolvedPlacement.value,
      offset: props.offset,
      margin: props.margin,
    });
    typeAhead.reset();
    focusFirstEnabled();
  } else if (!nextOpen && currentlyOpen) {
    menu.hidePopover();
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
    if (nextOpen) {
      const active = document.activeElement;
      if (
        active instanceof HTMLElement &&
        active !== document.body &&
        active !== document.documentElement &&
        !menuRef.value?.contains(active)
      ) {
        lastTrigger = active;
      } else if (!lastTrigger) {
        lastTrigger = resolveTrigger();
      }
    }
    if (open.value !== nextOpen) {
      open.value = nextOpen;
    }
  }
}

function handleToggle(event: Event): void {
  const menu = menuRef.value;
  const nextOpen =
    "newState" in event
      ? (event as ToggleEvent).newState === "open"
      : Boolean(menu?.matches(":popover-open"));
  if (open.value !== nextOpen) {
    open.value = nextOpen;
  }
  if (nextOpen) {
    typeAhead.reset();
    anchorHandle?.update({
      placement: resolvedPlacement.value,
      offset: props.offset,
      margin: props.margin,
    });
    if (menu && !menu.contains(document.activeElement)) {
      focusFirstEnabled();
    }
  } else {
    typeAhead.reset();
    if (
      lastTrigger &&
      lastTrigger.isConnected &&
      (document.activeElement === document.body || document.activeElement === null)
    ) {
      lastTrigger.focus();
    }
    lastTrigger = null;
  }
}

function handleKeydown(event: KeyboardEvent): void {
  const items = getMenuItems();
  if (items.length === 0) {
    return;
  }
  const activeIndex =
    document.activeElement instanceof HTMLElement ? items.indexOf(document.activeElement) : -1;

  const nextIndex = findNextEnabledIndex(
    items.map((el) => ({ disabled: isElementDisabled(el) })),
    activeIndex,
    event.key,
  );
  if (nextIndex !== null) {
    event.preventDefault();
    items[nextIndex]?.focus();
    return;
  }

  if (
    event.key.length === 1 &&
    /\S/.test(event.key) &&
    !event.ctrlKey &&
    !event.metaKey &&
    !event.altKey
  ) {
    const hit = typeAhead.match(
      items.map((el) => ({ label: el.textContent ?? "", disabled: isElementDisabled(el) })),
      event.key,
      activeIndex,
    );
    if (hit >= 0) {
      event.preventDefault();
      items[hit]?.focus();
    }
  }
}

function handleItemClick(item: AeMenuItemEntry, event: MouseEvent): void {
  if (item.disabled) {
    event.preventDefault();
    return;
  }
  const role = resolveItemRole(item);
  if (role === "menuitemcheckbox") {
    const nextChecked = !(item.checked ?? false);
    emit("toggleItem", item.id, nextChecked);
    emit("select", item.id);
    return;
  }
  if (role === "menuitemradio") {
    emit("toggleItem", item.id, true);
    emit("select", item.id);
    return;
  }
  hide();
  emit("select", item.id);
}

watch(open, (nextOpen) => {
  syncPopoverState(nextOpen);
});

watch(
  () => [resolvedPlacement.value, props.offset, props.margin, props.forceFallback] as const,
  () => {
    attachAnchor();
    if (open.value) {
      anchorHandle?.update({
        placement: resolvedPlacement.value,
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
  <span ref="host" class="ae-menu-host">
    <slot
      :id="uid"
      name="trigger"
      :open="open"
      :toggle="toggle"
      :close="hide"
      :attrs="triggerAttrs"
    />
    <div
      :id="uid"
      ref="menuEl"
      :class="menuClasses"
      :popover="popover"
      role="menu"
      :aria-label="label"
      @beforetoggle="handleBeforeToggle"
      @toggle="handleToggle"
      @keydown="handleKeydown"
    >
      <slot name="identity" />
      <slot :close="hide">
        <template v-for="(entry, index) in items" :key="entry.id ?? index">
          <div v-if="entry.type === 'header'" class="ae-menu__header">{{ entry.label }}</div>
          <div v-else-if="entry.type === 'divider'" class="ae-menu__divider" role="separator"></div>
          <component
            :is="entry.to ? linkComponent : entry.href ? 'a' : 'button'"
            v-else
            :class="['ae-menu__item', { 'ae-menu__item--danger': entry.danger }]"
            :type="!entry.to && !entry.href ? 'button' : undefined"
            :href="!entry.to && entry.href ? entry.href : undefined"
            :to="entry.to"
            :role="resolveItemRole(entry)"
            :aria-checked="
              resolveItemRole(entry) !== 'menuitem' ? String(Boolean(entry.checked)) : undefined
            "
            :aria-disabled="entry.disabled ? 'true' : undefined"
            @click="handleItemClick(entry, $event)"
          >
            <AeIcon
              v-if="resolveItemRole(entry) !== 'menuitem'"
              :name="resolveItemRole(entry) === 'menuitemradio' ? 'circle-dot' : 'check'"
              class="ae-menu__check"
            />
            <AeIcon v-if="entry.icon" :name="entry.icon" class="ae-menu__icon" />
            {{ entry.label }}
            <kbd v-if="entry.shortcut" class="ae-menu__shortcut">{{ entry.shortcut }}</kbd>
          </component>
        </template>
      </slot>
    </div>
  </span>
</template>
