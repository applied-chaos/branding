<script setup lang="ts">
import { useId, useTemplateRef } from "vue";

export interface CommandItem { id: string; label: string; icon?: string; detail?: string; shortcut?: string }
export interface CommandGroup { label: string; items: CommandItem[] }

withDefaults(defineProps<{
  groups: CommandGroup[]; label?: string; placeholder?: string; emptyTitle?: string; emptyHint?: string;
}>(), { label: "Command palette", placeholder: "Search commands", emptyTitle: "Nothing matches that", emptyHint: "" });
const emit = defineEmits<{ select: [id: string] }>();
const uid = useId();
const dlg = useTemplateRef<HTMLDialogElement>("dlg");
// Ctrl or Cmd K, light dismiss and filtering are ae.js behaviours keyed off the data attributes below.
const open = () => { if (dlg.value && !dlg.value.open) dlg.value.showModal(); };
const close = () => dlg.value?.close();
const pick = (id: string) => { close(); emit("select", id); };
defineExpose({ open, close });
</script>

<template>
  <dialog ref="dlg" class="ae-command" :aria-label="label" data-ae-light-dismiss data-ae-hotkey="k">
    <div class="ae-command__search">
      <i class="ae-i ae-i-search" aria-hidden="true"></i>
      <input
        class="ae-command__input" type="search" :placeholder="placeholder" :aria-label="placeholder"
        autocomplete="off" :data-ae-filter="`${uid}-list`" autofocus
      />
      <kbd>Esc</kbd>
    </div>
    <div :id="`${uid}-list`" class="ae-command__list">
      <div v-for="(g, gi) in groups" :key="gi" class="ae-command__group" role="group" :aria-labelledby="`${uid}-g${gi}`">
        <div :id="`${uid}-g${gi}`" class="ae-command__heading">{{ g.label }}</div>
        <button v-for="it in g.items" :key="it.id" class="ae-command__item" type="button" data-ae-filter-item @click="pick(it.id)">
          <i v-if="it.icon" :class="['ae-i', `ae-i-${it.icon}`, 'ae-command__icon']" aria-hidden="true"></i>{{ it.label }}<span v-if="it.detail" class="ae-command__detail">{{ it.detail }}</span><kbd v-if="it.shortcut" class="ae-menu__shortcut">{{ it.shortcut }}</kbd>
        </button>
      </div>
      <div class="ae-command__empty" data-ae-filter-empty hidden role="status">
        <strong>{{ emptyTitle }}</strong>{{ emptyHint }}
      </div>
    </div>
    <div class="ae-command__footer">
      <span><kbd>Up</kbd> <kbd>Down</kbd> to move</span><span><kbd>Enter</kbd> to run</span><span><kbd>Esc</kbd> to close</span>
    </div>
  </dialog>
</template>
