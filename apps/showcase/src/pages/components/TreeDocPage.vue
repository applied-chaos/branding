<script setup lang="ts">
import { renameTreeNode, type AeTreeNode } from "@applied-entropy/core";
import { AeTree, type AeTreeRenamePayload } from "@applied-entropy/vue";
import { ref } from "vue";
import ComponentDocFrame from "../../components/ComponentDocFrame.vue";
import DemoStage from "../../components/DemoStage.vue";
import type {
  ApiAttributeRow,
  ApiClassRow,
  ApiEventRow,
  ApiPropRow,
} from "../../components/apiTypes.js";

const initialNodes: AeTreeNode[] = [
  {
    id: "lancache",
    label: "lancache",
    children: [
      {
        id: "config",
        label: "config",
        children: [
          { id: "env", label: "lancache.env", icon: "file-text" },
          { id: "nginx", label: "nginx.conf", icon: "code" },
          { id: "prefill-yml", label: "prefill.yml", icon: "file-text" },
        ],
      },
      {
        id: "scripts",
        label: "scripts",
        children: [
          { id: "prefill-sh", label: "prefill.sh", icon: "terminal-2" },
          { id: "warm-py", label: "warm-cache.py", icon: "code" },
        ],
      },
      { id: "readme", label: "README.md", icon: "file-text" },
      { id: "compose", label: "docker-compose.yml", icon: "package" },
    ],
  },
];

const treeNodes = ref<AeTreeNode[]>(initialNodes);
const selectedId = ref<string | null>("nginx");
const expandedIds = ref<string[]>(["lancache", "config"]);

function handleRename(payload: AeTreeRenamePayload) {
  treeNodes.value = renameTreeNode(treeNodes.value, payload.id, payload.newLabel);
}

const treeNative = `<div class="ae-tree-box" style="width:min(100%, 340px)">
  <ul class="ae-tree" data-ae-tree aria-label="lancache project files (Native)">
    <li>
      <details open>
        <summary class="ae-tree__row" data-ae-tree-id="lancache" style="--ae-tree-depth:0"><i class="ae-i ae-i-chevron-right ae-tree__fold" aria-hidden="true"></i><i class="ae-i ae-i-folder ae-tree__icon" aria-hidden="true"></i><span class="ae-tree__name">lancache</span></summary>
        <ul>
          <li>
            <details open>
              <summary class="ae-tree__row" data-ae-tree-id="config" style="--ae-tree-depth:1"><i class="ae-i ae-i-chevron-right ae-tree__fold" aria-hidden="true"></i><i class="ae-i ae-i-folder ae-tree__icon" aria-hidden="true"></i><span class="ae-tree__name">config</span></summary>
              <ul>
                <li><button class="ae-tree__row" type="button" data-ae-tree-id="env" style="--ae-tree-depth:2"><span class="ae-tree__spacer"></span><i class="ae-i ae-i-file-text ae-tree__icon" aria-hidden="true"></i><span class="ae-tree__name">lancache.env</span></button></li>
                <li><button class="ae-tree__row" type="button" data-ae-tree-id="nginx" style="--ae-tree-depth:2" aria-current="true"><span class="ae-tree__spacer"></span><i class="ae-i ae-i-code ae-tree__icon" aria-hidden="true"></i><span class="ae-tree__name">nginx.conf</span></button></li>
                <li><button class="ae-tree__row" type="button" data-ae-tree-id="prefill-yml" style="--ae-tree-depth:2"><span class="ae-tree__spacer"></span><i class="ae-i ae-i-file-text ae-tree__icon" aria-hidden="true"></i><span class="ae-tree__name">prefill.yml</span></button></li>
              </ul>
            </details>
          </li>
          <li>
            <details>
              <summary class="ae-tree__row" data-ae-tree-id="scripts" style="--ae-tree-depth:1"><i class="ae-i ae-i-chevron-right ae-tree__fold" aria-hidden="true"></i><i class="ae-i ae-i-folder ae-tree__icon" aria-hidden="true"></i><span class="ae-tree__name">scripts</span></summary>
              <ul>
                <li><button class="ae-tree__row" type="button" data-ae-tree-id="prefill-sh" style="--ae-tree-depth:2"><span class="ae-tree__spacer"></span><i class="ae-i ae-i-terminal-2 ae-tree__icon" aria-hidden="true"></i><span class="ae-tree__name">prefill.sh</span></button></li>
                <li><button class="ae-tree__row" type="button" data-ae-tree-id="warm-py" style="--ae-tree-depth:2"><span class="ae-tree__spacer"></span><i class="ae-i ae-i-code ae-tree__icon" aria-hidden="true"></i><span class="ae-tree__name">warm-cache.py</span></button></li>
              </ul>
            </details>
          </li>
          <li><button class="ae-tree__row" type="button" data-ae-tree-id="readme" style="--ae-tree-depth:1"><span class="ae-tree__spacer"></span><i class="ae-i ae-i-file-text ae-tree__icon" aria-hidden="true"></i><span class="ae-tree__name">README.md</span></button></li>
          <li><button class="ae-tree__row" type="button" data-ae-tree-id="compose" style="--ae-tree-depth:1"><span class="ae-tree__spacer"></span><i class="ae-i ae-i-package ae-tree__icon" aria-hidden="true"></i><span class="ae-tree__name">docker-compose.yml</span></button></li>
        </ul>
      </details>
    </li>
  </ul>
</div>`;

const treeVue = `<AeTree
  :nodes="treeNodes"
  v-model:selected="selectedId"
  v-model:expanded="expandedIds"
  label="lancache project files"
  @rename="handleRename"
/>`;

const propsApi: ApiPropRow[] = [
  {
    name: "nodes",
    type: "readonly AeTreeNode[]",
    description: "Hierarchical folder and file definitions.",
  },
  {
    name: "selected",
    type: "string | null",
    default: "null",
    description: "Two-way bound selected node ID marked with aria-current='true'.",
  },
  {
    name: "expanded",
    type: "string[]",
    default: "[]",
    description: "Two-way bound list of expanded folder IDs.",
  },
  {
    name: "boxed",
    type: "boolean",
    default: "true",
    description: "Wraps the tree in a bordered .ae-tree-box card container.",
  },
  {
    name: "renamable",
    type: "boolean",
    default: "true",
    description: "Enables F2 and double-click inline rename.",
  },
  { name: "label", type: "string", description: "Accessible aria-label on the root tree list." },
];

const eventsApi: ApiEventRow[] = [
  {
    name: "select",
    payload: "AeTreeNode",
    description: "Emitted when a row is clicked or activated.",
  },
  {
    name: "toggle",
    payload: "AeTreeTogglePayload",
    description: "Emitted when a folder expands or collapses.",
  },
  {
    name: "rename",
    payload: "AeTreeRenamePayload",
    description: "Emitted when a validated inline rename is committed via Enter or blur.",
  },
];

const attributesApi: ApiAttributeRow[] = [
  {
    attribute: "data-ae-tree",
    values: "boolean",
    description: "Activates Native Helpers keyboard traversal, selection, and inline rename.",
  },
  {
    attribute: "data-ae-tree-id",
    values: "string",
    description: "Optional stable node identifier emitted in ae:tree-* event details.",
  },
  {
    attribute: "data-ae-tree-readonly",
    values: "boolean",
    description: "Disables inline rename on the tree or an individual row.",
  },
];

const classesApi: ApiClassRow[] = [
  { className: ".ae-tree-box", description: "Flat bordered panel around the tree." },
  {
    className: ".ae-tree / __row",
    description: "Nested folder summaries and file buttons indented by --ae-tree-depth.",
  },
  {
    className: ".ae-tree__fold / __spacer / __icon / __name",
    description: "Rotating chevron, file alignment spacer, icon, and truncated label.",
  },
  {
    className: ".ae-tree__input",
    description: "Inline rename input in Red Hat Mono with cyan focus ring.",
  },
];
</script>

<template>
  <ComponentDocFrame
    title="File tree"
    description="Nested folders and files sharing keyboard navigation, expand/collapse state, and F2 or double-click inline rename via Headless Core."
    package-path="@applied-entropy/styles · @applied-entropy/core · @applied-entropy/web · @applied-entropy/vue"
    :props-api="propsApi"
    :events-api="eventsApi"
    :attributes-api="attributesApi"
    :classes-api="classesApi"
  >
    <DemoStage
      title="Interactive project tree"
      description="Use Arrow keys, Home, End, and Left/Right to traverse and fold. Press F2 or double-click any row to rename; Enter commits and Escape cancels."
      :native-html="treeNative"
      :vue-code="treeVue"
    >
      <template #vue>
        <div style="width: min(100%, 340px)">
          <AeTree
            v-model:selected="selectedId"
            v-model:expanded="expandedIds"
            :nodes="treeNodes"
            label="lancache project files (Vue)"
            @rename="handleRename"
          />
        </div>
      </template>
    </DemoStage>
  </ComponentDocFrame>
</template>
