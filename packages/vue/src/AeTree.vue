<script setup lang="ts">
import {
  flattenVisibleTree,
  resolveTreeKeyAction,
  toggleTreeExpanded,
  validateTreeNodeName,
  type AeTreeNode,
} from "@applied-entropy/core";
import { computed, nextTick, ref } from "vue";
import AeTreeBranch from "./AeTreeBranch.vue";

export interface AeTreeTogglePayload {
  id: string;
  expanded: boolean;
  node: AeTreeNode;
}

export interface AeTreeRenamePayload {
  id: string;
  oldLabel: string;
  newLabel: string;
  node: AeTreeNode;
}

export interface AeTreeProps {
  nodes: readonly AeTreeNode[];
  label?: string;
  boxed?: boolean;
  renamable?: boolean;
}

const props = withDefaults(defineProps<AeTreeProps>(), {
  label: undefined,
  boxed: true,
  renamable: true,
});

const selected = defineModel<string | null>("selected", { default: null });
const expanded = defineModel<string[]>("expanded", { default: () => [] });

const emit = defineEmits<{
  select: [node: AeTreeNode];
  toggle: [payload: AeTreeTogglePayload];
  rename: [payload: AeTreeRenamePayload];
}>();

const treeEl = ref<HTMLElement | null>(null);
const renamingId = ref<string | null>(null);
const renameDraft = ref("");

const expandedSet = computed(() => new Set(expanded.value));
const flatVisible = computed(() => flattenVisibleTree(props.nodes, expandedSet.value));

function findNode(list: readonly AeTreeNode[], id: string): AeTreeNode | null {
  for (const node of list) {
    if (node.id === id) {
      return node;
    }
    if (node.children) {
      const found = findNode(node.children, id);
      if (found) {
        return found;
      }
    }
  }
  return null;
}

function focusRow(id: string) {
  const host = treeEl.value;
  if (!host) {
    return;
  }
  const escaped = typeof CSS !== "undefined" && CSS.escape ? CSS.escape(id) : id;
  host.querySelector<HTMLElement>(`[data-tree-id="${escaped}"]`)?.focus();
}

function selectNode(node: AeTreeNode) {
  if (node.disabled) {
    return;
  }
  selected.value = node.id;
  emit("select", node);
}

function setFolderExpanded(node: AeTreeNode, nextState?: boolean) {
  const next = toggleTreeExpanded(expandedSet.value, node.id, nextState);
  const isExpanded = next.has(node.id);
  expanded.value = Array.from(next);
  emit("toggle", { id: node.id, expanded: isExpanded, node });
}

function startRename(node: AeTreeNode) {
  if (!props.renamable || node.disabled) {
    return;
  }
  renamingId.value = node.id;
  renameDraft.value = node.label;
}

async function finishRename(node: AeTreeNode, commit: boolean) {
  if (renamingId.value !== node.id) {
    return;
  }
  const draft = renameDraft.value;
  renamingId.value = null;
  renameDraft.value = "";

  if (commit) {
    const validation = validateTreeNodeName(draft, node.label);
    if (validation.valid) {
      emit("rename", {
        id: node.id,
        oldLabel: node.label,
        newLabel: validation.value,
        node,
      });
    }
  }

  await nextTick();
  focusRow(node.id);
}

async function handleKeydown(payload: { node: AeTreeNode; event: KeyboardEvent }) {
  const { node, event } = payload;
  const action = resolveTreeKeyAction(flatVisible.value, node.id, event.key);
  if (action.type === "none") {
    return;
  }

  event.preventDefault();

  if (action.type === "focus") {
    focusRow(action.id);
    return;
  }
  if (action.type === "expand" || action.type === "collapse") {
    const target = findNode(props.nodes, action.id);
    if (target) {
      setFolderExpanded(target, action.type === "expand");
    }
    return;
  }
  if (action.type === "select") {
    const target = findNode(props.nodes, action.id);
    if (target) {
      selectNode(target);
    }
    return;
  }
  if (action.type === "rename") {
    const target = findNode(props.nodes, action.id);
    if (target) {
      selectNode(target);
      startRename(target);
    }
  }
}
</script>

<template>
  <div v-if="boxed" class="ae-tree-box">
    <ul ref="treeEl" class="ae-tree" :aria-label="label">
      <AeTreeBranch
        :nodes="nodes"
        :depth="0"
        :selected-id="selected"
        :expanded-ids="expandedSet"
        :renaming-id="renamingId"
        :rename-draft="renameDraft"
        @select="selectNode"
        @toggle-folder="setFolderExpanded($event)"
        @start-rename="startRename"
        @update-draft="renameDraft = $event"
        @commit-rename="finishRename($event, true)"
        @cancel-rename="finishRename($event, false)"
        @keydown="handleKeydown"
      />
    </ul>
  </div>
  <ul v-else ref="treeEl" class="ae-tree" :aria-label="label">
    <AeTreeBranch
      :nodes="nodes"
      :depth="0"
      :selected-id="selected"
      :expanded-ids="expandedSet"
      :renaming-id="renamingId"
      :rename-draft="renameDraft"
      @select="selectNode"
      @toggle-folder="setFolderExpanded($event)"
      @start-rename="startRename"
      @update-draft="renameDraft = $event"
      @commit-rename="finishRename($event, true)"
      @cancel-rename="finishRename($event, false)"
      @keydown="handleKeydown"
    />
  </ul>
</template>
