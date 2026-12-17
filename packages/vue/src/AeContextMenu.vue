<script setup lang="ts">
import { computeContextMenuPosition, resolveContextMenuPoint } from "@applied-entropy/core";
import { onBeforeUnmount, useId, useTemplateRef, watch } from "vue";
import AeIcon from "./AeIcon.vue";
import type { AeMenuEntry } from "./AeMenu.vue";
import { useLinkComponent } from "./composables/useLinkComponent.js";
import { useMenuItems } from "./composables/useMenuItems.js";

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

let openController: AbortController | null = null;
let lastFocus: HTMLElement | null = null;
let openedByKeyTimestamp = 0;

const {
  resolveItemRole,
  focusFirstEnabled,
  resetTypeAhead,
  handleKeydown: handleMenuKeydown,
  handleItemClick,
} = useMenuItems({
  menuRef,
  onSelect: (id) => emit("select", id),
  onToggleItem: (id, checked) => emit("toggleItem", id, checked),
  onClose: close,
});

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
  resetTypeAhead();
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
  resetTypeAhead();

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
