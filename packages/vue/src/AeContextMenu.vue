<script setup lang="ts">
import {
  computeContextMenuPosition,
  createTypeAheadMatcher,
  findNextEnabledIndex,
  resolveContextMenuPoint,
} from "@applied-entropy/core";
import { onBeforeUnmount, useId, useTemplateRef, watch } from "vue";
import AeIcon from "./AeIcon.vue";
import type { AeMenuEntry, AeMenuItemEntry } from "./AeMenu.vue";
import { useLinkComponent } from "./composables/useLinkComponent.js";

export interface AeContextMenuProps {
  items?: readonly AeMenuEntry[];
  label: string;
  targetLabel?: string;
  area?: boolean;
  margin?: number;
  keyboardInset?: number;
}

const props = withDefaults(defineProps<AeContextMenuProps>(), {
  items: () => [],
  targetLabel: undefined,
  area: false,
  margin: 8,
  keyboardInset: 16,
});

const open = defineModel<boolean>("open", { default: false });

const emit = defineEmits<{
  select: [id: string];
  toggleItem: [id: string, checked: boolean];
}>();

const targetRef = useTemplateRef<HTMLElement>("targetEl");
const menuRef = useTemplateRef<HTMLElement>("menuEl");
const uid = useId();
const linkComponent = useLinkComponent();
const typeAhead = createTypeAheadMatcher();

let openController: AbortController | null = null;
let lastFocus: HTMLElement | null = null;
let openedByKeyTimestamp = 0;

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

function teardownOpenListeners(): void {
  openController?.abort();
  openController = null;
}

function restoreFocus(): void {
  const menu = menuRef.value;
  const recipient = lastFocus ?? targetRef.value;
  lastFocus = null;
  if (
    recipient &&
    recipient.isConnected &&
    (menu?.contains(document.activeElement) ||
      document.activeElement === document.body ||
      document.activeElement === null)
  ) {
    recipient.focus();
  }
}

function close(): void {
  teardownOpenListeners();
  const menu = menuRef.value;
  if (menu && menu.matches(":popover-open") && typeof menu.hidePopover === "function") {
    menu.hidePopover();
  }
  open.value = false;
  typeAhead.reset();
  restoreFocus();
}

function openAt(x: number, y: number): void {
  const menu = menuRef.value;
  if (!menu || typeof menu.showPopover !== "function") {
    return;
  }

  const active = document.activeElement;
  lastFocus =
    active instanceof HTMLElement &&
    active !== document.body &&
    active !== document.documentElement &&
    !menu.contains(active)
      ? active
      : targetRef.value;

  teardownOpenListeners();
  if (menu.matches(":popover-open")) {
    menu.hidePopover();
  }

  menu.showPopover();
  open.value = true;
  typeAhead.reset();

  const rect = menu.getBoundingClientRect();
  const width = menu.offsetWidth || rect.width;
  const height = menu.offsetHeight || rect.height;
  const pos = computeContextMenuPosition(
    { x, y },
    { width, height },
    { width: window.innerWidth, height: window.innerHeight },
    { margin: props.margin },
  );
  menu.style.left = `${pos.left}px`;
  menu.style.top = `${pos.top}px`;

  focusFirstEnabled();

  const controller = new AbortController();
  openController = controller;

  document.addEventListener(
    "pointerdown",
    (event) => {
      if (event.target instanceof Node && !menu.contains(event.target)) {
        close();
      }
    },
    { capture: true, signal: controller.signal },
  );

  document.addEventListener(
    "keydown",
    (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        close();
      }
    },
    { signal: controller.signal },
  );

  window.addEventListener(
    "scroll",
    () => {
      close();
    },
    { capture: true, passive: true, signal: controller.signal },
  );

  window.addEventListener(
    "resize",
    () => {
      close();
    },
    { passive: true, signal: controller.signal },
  );
}

function handleContextMenu(event: MouseEvent): void {
  const target = targetRef.value;
  if (!target) {
    return;
  }
  event.preventDefault();
  if (Date.now() - openedByKeyTimestamp < 50 && event.clientX === 0 && event.clientY === 0) {
    return;
  }
  const point = resolveContextMenuPoint(
    { x: event.clientX, y: event.clientY },
    target.getBoundingClientRect(),
    props.keyboardInset,
  );
  openAt(point.x, point.y);
}

function handleTargetKeydown(event: KeyboardEvent): void {
  const isContextKey = event.key === "ContextMenu" || (event.shiftKey && event.key === "F10");
  if (!isContextKey || !targetRef.value) {
    return;
  }
  event.preventDefault();
  openedByKeyTimestamp = Date.now();
  const point = resolveContextMenuPoint(
    { x: 0, y: 0 },
    targetRef.value.getBoundingClientRect(),
    props.keyboardInset,
  );
  openAt(point.x, point.y);
}

function handleMenuKeydown(event: KeyboardEvent): void {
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
    emit("toggleItem", item.id, !(item.checked ?? false));
    emit("select", item.id);
    return;
  }
  if (role === "menuitemradio") {
    emit("toggleItem", item.id, true);
    emit("select", item.id);
    return;
  }
  close();
  emit("select", item.id);
}

watch(open, (nextOpen) => {
  const menu = menuRef.value;
  if (!nextOpen && menu?.matches(":popover-open")) {
    close();
  } else if (nextOpen && menu && !menu.matches(":popover-open") && targetRef.value) {
    const point = resolveContextMenuPoint(
      { x: 0, y: 0 },
      targetRef.value.getBoundingClientRect(),
      props.keyboardInset,
    );
    openAt(point.x, point.y);
  }
});

onBeforeUnmount(() => {
  teardownOpenListeners();
  const menu = menuRef.value;
  if (menu?.matches(":popover-open")) {
    menu.hidePopover();
  }
});

defineExpose({
  openAt,
  close,
});
</script>

<template>
  <div class="ae-context-menu-host">
    <div
      ref="targetEl"
      :class="area ? 'ae-context-area' : undefined"
      tabindex="0"
      :aria-label="targetLabel"
      @contextmenu="handleContextMenu"
      @keydown="handleTargetKeydown"
    >
      <slot />
    </div>

    <div
      :id="uid"
      ref="menuEl"
      class="ae-menu ae-context-menu"
      popover="manual"
      role="menu"
      :aria-label="label"
      @keydown="handleMenuKeydown"
    >
      <slot name="menu" :close="close">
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
  </div>
</template>
