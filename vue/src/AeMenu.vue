<script setup lang="ts">
import { useId, useTemplateRef } from "vue";

export type MenuEntry =
  | { type: "header"; label: string }
  | { type: "divider" }
  | { type: "item"; id: string; label: string; icon?: string; shortcut?: string; danger?: boolean; disabled?: boolean; checked?: boolean };
defineProps<{ items: MenuEntry[]; label: string; end?: boolean }>();
const emit = defineEmits<{ select: [id: string] }>();
const uid = useId();
const menu = useTemplateRef<HTMLElement>("menu");

const enabled = () => [...menu.value!.querySelectorAll<HTMLElement>('[role^="menuitem"]:not([aria-disabled="true"])')];

function onToggle(e: Event) {
  if ((e as ToggleEvent).newState === "open") enabled()[0]?.focus();
}
function onKey(e: KeyboardEvent) {
  const items = enabled();
  const i = items.indexOf(document.activeElement as HTMLElement);
  const go = (n: number) => { e.preventDefault(); items[(n + items.length) % items.length]?.focus(); };
  if (e.key === "ArrowDown") go(i + 1);
  else if (e.key === "ArrowUp") go(i - 1);
  else if (e.key === "Home") go(0);
  else if (e.key === "End") go(items.length - 1);
  else if (e.key.length === 1 && /\S/.test(e.key)) {
    const hit = items.findIndex((el, j) => j > i && el.textContent!.trim().toLowerCase().startsWith(e.key.toLowerCase()));
    if (hit >= 0) go(hit);
  }
}
function pick(id: string) {
  menu.value?.hidePopover?.();
  emit("select", id);
}
</script>

<template>
  <slot name="trigger" :target="uid" />
  <div :id="uid" ref="menu" :class="['ae-menu', { 'ae-menu--end': end }]" popover role="menu" :aria-label="label" @toggle="onToggle" @keydown="onKey">
    <slot name="identity" />
    <template v-for="(m, n) in items" :key="n">
      <div v-if="m.type === 'header'" class="ae-menu__header">{{ m.label }}</div>
      <div v-else-if="m.type === 'divider'" class="ae-menu__divider" role="separator"></div>
      <button
        v-else :class="['ae-menu__item', { 'ae-menu__item--danger': m.danger }]" type="button"
        :role="m.checked === undefined ? 'menuitem' : 'menuitemradio'" :aria-checked="m.checked === undefined ? undefined : m.checked"
        :aria-disabled="m.disabled || undefined" @click="!m.disabled && pick(m.id)"
      >
        <i v-if="m.icon" :class="['ae-i', `ae-i-${m.icon}`, 'ae-menu__icon']" aria-hidden="true"></i>{{ m.label }}<kbd v-if="m.shortcut" class="ae-menu__shortcut">{{ m.shortcut }}</kbd><i v-if="m.checked !== undefined" class="ae-i ae-i-check ae-menu__check" aria-hidden="true"></i>
      </button>
    </template>
  </div>
</template>
