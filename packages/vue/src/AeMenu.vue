<script setup lang="ts">
import type { AeIconName, AePlacement } from "@applied-entropy/core";
import { computed, useId, useTemplateRef, type FunctionalComponent } from "vue";
import AeIcon from "./AeIcon.vue";
import AeTooltip from "./AeTooltip.vue";
import { useAnchoredPopover } from "./composables/useAnchoredPopover.js";
import { useLinkComponent } from "./composables/useLinkComponent.js";
import { useMenuItems } from "./composables/useMenuItems.js";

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
  /** Replaces the tick of a checkbox or radio item. */
  checkIcon?: AeIconName;
  shortcut?: string;
  danger?: boolean;
  disabled?: boolean;
  /** Hint shown on hover and keyboard focus, typically why the item is disabled. */
  tooltip?: string;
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

const Passthrough: FunctionalComponent = (_props, { slots }) => slots.default?.();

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

/** A header names the items below it, up to the next header or divider. */
const sections = computed(() => {
  const result: { labelled: boolean; entries: AeMenuEntry[] }[] = [];
  for (const entry of props.items) {
    const last = result.at(-1);
    if (!last || entry.type === "header" || (entry.type === "divider" && last.labelled)) {
      result.push({ labelled: entry.type === "header", entries: [entry] });
    } else {
      last.entries.push(entry);
    }
  }
  return result;
});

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
  "data-ae-vue": "",
  "aria-haspopup": "menu" as const,
  "aria-expanded": open.value ? ("true" as const) : ("false" as const),
}));

const { resolveItemRole, focusFirstEnabled, resetTypeAhead, handleKeydown, handleItemClick } =
  useMenuItems({
    menuRef,
    onSelect: (id) => emit("select", id),
    onToggleItem: (id, checked) => emit("toggleItem", id, checked),
    onClose: () => {
      open.value = false;
    },
  });

const { mode, show, hide, toggle, handleBeforeToggle, handleToggle } = useAnchoredPopover({
  hostRef,
  popoverRef: menuRef,
  open,
  uid,
  placement: () => resolvedPlacement.value,
  offset: () => props.offset,
  margin: () => props.margin,
  forceFallback: () => props.forceFallback,
  onOpen: (menu) => {
    resetTypeAhead();
    if (menu && !menu.contains(document.activeElement)) {
      focusFirstEnabled();
    }
  },
  onClose: () => {
    resetTypeAhead();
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
      data-ae-vue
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
        <component
          :is="section.labelled ? 'div' : Passthrough"
          v-for="(section, sectionIndex) in sections"
          :key="sectionIndex"
          v-bind="
            section.labelled
              ? { role: 'group', 'aria-labelledby': `${uid}-header-${sectionIndex}` }
              : {}
          "
        >
          <template v-for="(entry, index) in section.entries" :key="entry.id ?? index">
            <div
              v-if="entry.type === 'header'"
              :id="`${uid}-header-${sectionIndex}`"
              class="ae-menu__header"
            >
              {{ entry.label }}
            </div>
            <div
              v-else-if="entry.type === 'divider'"
              class="ae-menu__divider"
              role="separator"
            ></div>
            <component
              :is="entry.tooltip ? AeTooltip : Passthrough"
              v-else
              v-bind="entry.tooltip ? { content: entry.tooltip, placement: 'end' } : {}"
            >
              <component
                :is="entry.to ? linkComponent : entry.href ? 'a' : 'button'"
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
                  :name="
                    entry.checkIcon ??
                    (resolveItemRole(entry) === 'menuitemradio' ? 'circle-dot' : 'check')
                  "
                  class="ae-menu__check"
                />
                <AeIcon v-if="entry.icon" :name="entry.icon" class="ae-menu__icon" />
                {{ entry.label }}
                <kbd v-if="entry.shortcut" class="ae-menu__shortcut">{{ entry.shortcut }}</kbd>
              </component>
            </component>
          </template>
        </component>
      </slot>
    </div>
  </span>
</template>
