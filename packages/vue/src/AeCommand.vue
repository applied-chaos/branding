<script setup lang="ts">
import {
  filterCommandGroups,
  getCommandPaletteNextIndex,
  matchesCommandHotkey,
  type AeCommandGroup,
  type AeCommandItem,
} from "@applied-entropy/core";
import { computed, onBeforeUnmount, onMounted, ref, useId, useTemplateRef, watch } from "vue";
import AeIcon from "./AeIcon.vue";
import { useCommand } from "./composables/useCommand.js";

export interface AeCommandProps {
  groups?: readonly AeCommandGroup[];
  label?: string;
  placeholder?: string;
  emptyTitle?: string;
  emptyHint?: string;
  hotkey?: string | false;
  lightDismiss?: boolean;
  global?: boolean;
}

const props = withDefaults(defineProps<AeCommandProps>(), {
  groups: () => [],
  label: "Command palette",
  placeholder: "Search commands",
  emptyTitle: "Nothing matches that",
  emptyHint: "",
  hotkey: "k",
  lightDismiss: true,
  global: true,
});

const open = defineModel<boolean>("open", { default: false });

const emit = defineEmits<{
  select: [id: string, item: AeCommandItem];
  close: [];
}>();

const dialogRef = useTemplateRef<HTMLDialogElement>("dialogEl");
const inputRef = useTemplateRef<HTMLInputElement>("inputEl");
const uid = useId();
const query = ref("");
const store = useCommand();

let opener: HTMLElement | null = null;
let hotkeyController: AbortController | null = null;

const allGroups = computed<readonly AeCommandGroup[]>(() =>
  props.global ? [...props.groups, ...store.groups.value] : props.groups,
);

const filteredGroups = computed(() => filterCommandGroups(allGroups.value, query.value));

function restoreOpener(): void {
  const target = opener;
  opener = null;
  if (target && target.isConnected) {
    target.focus();
  }
}

function syncDialog(nextOpen: boolean): void {
  const dialog = dialogRef.value;
  if (!dialog || dialog.open === nextOpen) {
    return;
  }
  if (nextOpen) {
    const active = document.activeElement;
    if (
      active instanceof HTMLElement &&
      active !== document.body &&
      active !== document.documentElement &&
      !dialog.contains(active)
    ) {
      opener = active;
    }
    dialog.showModal();
    inputRef.value?.focus();
  } else {
    dialog.close();
    query.value = "";
    restoreOpener();
  }
}

function show(): void {
  open.value = true;
  if (props.global) {
    store.open();
  }
}

function hide(): void {
  const dialog = dialogRef.value;
  if (dialog && dialog.open) {
    dialog.close();
  }
  query.value = "";
  open.value = false;
  if (props.global) {
    store.close();
  }
  restoreOpener();
}

function toggle(): void {
  if (open.value || dialogRef.value?.open) {
    hide();
  } else {
    show();
  }
}

function handleBackdropClick(event: MouseEvent): void {
  if (props.lightDismiss && event.target === dialogRef.value) {
    hide();
  }
}

function handleDialogClose(): void {
  query.value = "";
  open.value = false;
  if (props.global && store.isOpen.value) {
    store.close();
  }
  restoreOpener();
  emit("close");
}

function pick(item: AeCommandItem): void {
  if (item.disabled) {
    return;
  }
  hide();
  item.action?.();
  emit("select", item.id, item);
}

function getVisibleItemElements(): HTMLElement[] {
  const dialog = dialogRef.value;
  if (!dialog) {
    return [];
  }
  return Array.from(dialog.querySelectorAll<HTMLElement>(".ae-command__item"));
}

function isElementDisabled(el: HTMLElement): boolean {
  return (
    el.getAttribute("aria-disabled") === "true" || (el instanceof HTMLButtonElement && el.disabled)
  );
}

function handleDialogKeydown(event: KeyboardEvent): void {
  const input = inputRef.value;
  const elements = getVisibleItemElements();
  const activeEl = document.activeElement;
  const inInput = input !== null && activeEl === input;

  if (event.key === "Enter" && inInput) {
    const firstEnabled = elements.find((el) => !isElementDisabled(el));
    if (firstEnabled) {
      event.preventDefault();
      firstEnabled.click();
    }
    return;
  }

  const activeIndex = inInput
    ? -1
    : activeEl instanceof HTMLElement
      ? elements.indexOf(activeEl)
      : -1;

  const next = getCommandPaletteNextIndex(
    elements.map((el) => ({ disabled: isElementDisabled(el) })),
    activeIndex,
    event.key,
  );

  if (next === null) {
    return;
  }

  event.preventDefault();
  if (next === "input") {
    input?.focus();
  } else {
    elements[next]?.focus();
  }
}

function bindGlobalHotkey(): void {
  hotkeyController?.abort();
  hotkeyController = null;
  if (props.hotkey === false) {
    return;
  }
  const key = props.hotkey;
  const controller = new AbortController();
  hotkeyController = controller;
  document.addEventListener(
    "keydown",
    (event) => {
      if (!matchesCommandHotkey(event, key)) {
        return;
      }
      event.preventDefault();
      toggle();
    },
    { signal: controller.signal },
  );
}

watch(open, (nextOpen) => {
  if (props.global && store.isOpen.value !== nextOpen) {
    if (nextOpen) {
      store.open();
    } else {
      store.close();
    }
  }
  syncDialog(nextOpen);
});

watch(
  () => store.isOpen.value,
  (storeOpen) => {
    if (props.global && open.value !== storeOpen) {
      open.value = storeOpen;
    }
  },
);

watch(
  () => props.hotkey,
  () => {
    bindGlobalHotkey();
  },
);

onMounted(() => {
  bindGlobalHotkey();
  if (open.value || (props.global && store.isOpen.value)) {
    open.value = true;
    syncDialog(true);
  }
});

onBeforeUnmount(() => {
  hotkeyController?.abort();
  hotkeyController = null;
  const dialog = dialogRef.value;
  if (dialog && dialog.open) {
    dialog.close();
  }
  if (props.global && store.isOpen.value) {
    store.close();
  }
  opener = null;
});

defineExpose({
  open: show,
  close: hide,
  toggle,
  query,
  dialog: dialogRef,
});
</script>

<template>
  <dialog
    ref="dialogEl"
    data-ae-vue
    class="ae-command"
    :aria-label="label"
    @click="handleBackdropClick"
    @close="handleDialogClose"
    @keydown="handleDialogKeydown"
  >
    <div class="ae-command__search">
      <AeIcon name="search" />
      <input
        ref="inputEl"
        v-model="query"
        class="ae-command__input"
        type="search"
        :placeholder="placeholder"
        :aria-label="placeholder"
        autocomplete="off"
        autofocus
      />
      <kbd>Esc</kbd>
    </div>

    <div :id="`${uid}-list`" class="ae-command__list">
      <div
        v-for="(group, groupIndex) in filteredGroups"
        :key="group.id ?? group.label ?? groupIndex"
        class="ae-command__group"
        role="group"
        :aria-labelledby="`${uid}-g${groupIndex}`"
      >
        <div :id="`${uid}-g${groupIndex}`" class="ae-command__heading">{{ group.label }}</div>
        <button
          v-for="item in group.items"
          :key="item.id"
          class="ae-command__item"
          type="button"
          :aria-disabled="item.disabled ? 'true' : undefined"
          @click="pick(item)"
        >
          <AeIcon v-if="item.icon" :name="item.icon" class="ae-command__icon" />
          {{ item.label }}
          <span v-if="item.detail" class="ae-command__detail">{{ item.detail }}</span>
          <kbd v-if="item.shortcut" class="ae-menu__shortcut">{{ item.shortcut }}</kbd>
        </button>
      </div>

      <div v-if="filteredGroups.length === 0" class="ae-command__empty" role="status">
        <strong>{{ emptyTitle }}</strong>
        <template v-if="emptyHint">{{ emptyHint }}</template>
      </div>
    </div>

    <div class="ae-command__footer">
      <span><kbd>Up</kbd> <kbd>Down</kbd> to move</span>
      <span><kbd>Enter</kbd> to run</span>
      <span><kbd>Esc</kbd> to close</span>
    </div>
  </dialog>
</template>
