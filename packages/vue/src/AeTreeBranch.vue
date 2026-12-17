<script setup lang="ts">
import { getRenameSelectionEnd, isTreeFolder, type AeTreeNode } from "@applied-entropy/core";
import { nextTick, watch } from "vue";
import AeIcon from "./AeIcon.vue";

defineOptions({ name: "AeTreeBranch" });

const props = defineProps<{
  nodes: readonly AeTreeNode[];
  depth: number;
  selectedId: string | null;
  expandedIds: ReadonlySet<string>;
  renamingId: string | null;
  renameDraft: string;
}>();

const emit = defineEmits<{
  select: [node: AeTreeNode];
  "toggle-folder": [node: AeTreeNode];
  "start-rename": [node: AeTreeNode];
  "update-draft": [value: string];
  "commit-rename": [node: AeTreeNode];
  "cancel-rename": [node: AeTreeNode];
  keydown: [payload: { node: AeTreeNode; event: KeyboardEvent }];
}>();

let activeInput: HTMLInputElement | null = null;

function setRenameInput(el: unknown) {
  if (el instanceof HTMLInputElement) {
    activeInput = el;
  }
}

watch(
  () => props.renamingId,
  async (id) => {
    if (!id) {
      activeInput = null;
      return;
    }
    const match = props.nodes.find((node) => node.id === id);
    if (!match) {
      return;
    }
    await nextTick();
    if (activeInput) {
      activeInput.focus();
      activeInput.setSelectionRange(0, getRenameSelectionEnd(match.label));
    }
  },
  { immediate: true },
);

function onSummaryClick(node: AeTreeNode, event: MouseEvent) {
  if ((event.target as Element | null)?.closest("input")) {
    return;
  }
  event.preventDefault();
  if (node.disabled) {
    return;
  }
  emit("select", node);
  emit("toggle-folder", node);
}

function onFileClick(node: AeTreeNode, event: MouseEvent) {
  if ((event.target as Element | null)?.closest("input")) {
    return;
  }
  if (node.disabled) {
    return;
  }
  emit("select", node);
}

function onRowDblClick(node: AeTreeNode, event: MouseEvent) {
  if ((event.target as Element | null)?.closest("input")) {
    return;
  }
  if (node.disabled) {
    return;
  }
  event.preventDefault();
  emit("start-rename", node);
}

function onRowKeydown(node: AeTreeNode, event: KeyboardEvent) {
  if (event.target !== event.currentTarget) {
    return;
  }
  emit("keydown", { node, event });
}

function onInputKeydown(node: AeTreeNode, event: KeyboardEvent) {
  event.stopPropagation();
  if (event.key === "Enter") {
    event.preventDefault();
    emit("commit-rename", node);
  } else if (event.key === "Escape") {
    event.preventDefault();
    emit("cancel-rename", node);
  }
}
</script>

<template>
  <li v-for="node in nodes" :key="node.id">
    <details v-if="isTreeFolder(node)" :open="expandedIds.has(node.id)">
      <summary
        class="ae-tree__row"
        :data-tree-id="node.id"
        :style="{ '--ae-tree-depth': depth }"
        :aria-current="selectedId === node.id ? 'true' : undefined"
        :aria-disabled="node.disabled ? 'true' : undefined"
        @click="onSummaryClick(node, $event)"
        @dblclick="onRowDblClick(node, $event)"
        @keydown="onRowKeydown(node, $event)"
      >
        <AeIcon name="chevron-right" class="ae-tree__fold" />
        <AeIcon :name="node.icon ?? 'folder'" class="ae-tree__icon" />
        <input
          v-if="renamingId === node.id"
          :ref="setRenameInput"
          class="ae-tree__input"
          type="text"
          aria-label="Rename"
          spellcheck="false"
          :value="renameDraft"
          @input="emit('update-draft', ($event.target as HTMLInputElement).value)"
          @keydown="onInputKeydown(node, $event)"
          @keyup.stop
          @click.stop.prevent
          @blur="emit('commit-rename', node)"
        />
        <span v-else class="ae-tree__name" :class="{ 'ae-tree__name--mono': node.mono }">
          {{ node.label }}
        </span>
      </summary>
      <ul v-if="node.children && node.children.length > 0">
        <AeTreeBranch
          :nodes="node.children"
          :depth="depth + 1"
          :selected-id="selectedId"
          :expanded-ids="expandedIds"
          :renaming-id="renamingId"
          :rename-draft="renameDraft"
          @select="emit('select', $event)"
          @toggle-folder="emit('toggle-folder', $event)"
          @start-rename="emit('start-rename', $event)"
          @update-draft="emit('update-draft', $event)"
          @commit-rename="emit('commit-rename', $event)"
          @cancel-rename="emit('cancel-rename', $event)"
          @keydown="emit('keydown', $event)"
        />
      </ul>
    </details>

    <button
      v-else
      type="button"
      class="ae-tree__row"
      :data-tree-id="node.id"
      :style="{ '--ae-tree-depth': depth }"
      :aria-current="selectedId === node.id ? 'true' : undefined"
      :disabled="node.disabled"
      @click="onFileClick(node, $event)"
      @dblclick="onRowDblClick(node, $event)"
      @keydown="onRowKeydown(node, $event)"
    >
      <span class="ae-tree__spacer" aria-hidden="true"></span>
      <AeIcon :name="node.icon ?? 'file'" class="ae-tree__icon" />
      <input
        v-if="renamingId === node.id"
        :ref="setRenameInput"
        class="ae-tree__input"
        type="text"
        aria-label="Rename"
        spellcheck="false"
        :value="renameDraft"
        @input="emit('update-draft', ($event.target as HTMLInputElement).value)"
        @keydown="onInputKeydown(node, $event)"
        @keyup.stop
        @click.stop.prevent
        @blur="emit('commit-rename', node)"
      />
      <span v-else class="ae-tree__name" :class="{ 'ae-tree__name--mono': node.mono }">
        {{ node.label }}
      </span>
    </button>
  </li>
</template>
