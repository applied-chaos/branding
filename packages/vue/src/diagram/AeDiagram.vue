<script setup lang="ts">
import {
  AE_DIAGRAM_DEFAULT_EMPTY_TEXT,
  AE_DIAGRAM_DEFAULT_EMPTY_TITLE,
  AE_DIAGRAM_DEFAULT_LOADING_LABEL,
  describeDiagramEdges,
  diagramNeighbourhood,
  layoutDiagram,
  type AeDiagramDirection,
  type AeDiagramEdge,
  type AeDiagramGroup,
  type AeDiagramLayout,
  type AeDiagramNode,
  type AeDiagramNodeLayout,
} from "@applied-entropy/core/diagram";
import { computed, ref, useId, watch } from "vue";
import {
  resolveLinkTarget,
  useLinkComponent,
  type AeLinkLocation,
} from "../composables/useLinkComponent.js";

export type AeDiagramVueNode = AeDiagramNode & { to?: AeLinkLocation };

export interface AeDiagramProps {
  groups?: AeDiagramGroup[];
  nodes?: AeDiagramVueNode[];
  edges?: AeDiagramEdge[];
  direction?: AeDiagramDirection;
  caption?: string;
}

const props = withDefaults(defineProps<AeDiagramProps>(), {
  groups: () => [],
  nodes: () => [],
  edges: () => [],
  direction: "right",
  caption: undefined,
});

const emit = defineEmits<{
  "node-click": [node: AeDiagramVueNode, event: MouseEvent];
}>();

const captionId = useId();
const linkComponent = useLinkComponent();
const layout = ref<AeDiagramLayout | null>(null);
const error = ref<string | null>(null);
const focusId = ref<string | null>(null);
let run = 0;

const data = computed(() => ({
  direction: props.direction,
  groups: props.groups,
  nodes: props.nodes,
  edges: props.edges,
}));
const name = computed(() => props.caption || "Diagram");
const descriptions = computed(() => describeDiagramEdges(data.value));
const hood = computed(() =>
  focusId.value && layout.value ? diagramNeighbourhood(layout.value.edges, focusId.value) : null,
);
const sourceNodes = computed(() => new Map(props.nodes.map((n) => [n.id, n])));

watch(
  data,
  async (next) => {
    const token = ++run;
    layout.value = null;
    error.value = null;
    focusId.value = null;
    if (next.nodes.length === 0) return;
    try {
      const result = await layoutDiagram(next);
      if (token === run) layout.value = result;
    } catch (e) {
      if (token === run) error.value = e instanceof Error ? e.message : String(e);
    }
  },
  { immediate: true, deep: true },
);

function box(b: { x: number; y: number; width: number; height: number }) {
  return { left: `${b.x}px`, top: `${b.y}px`, width: `${b.width}px`, height: `${b.height}px` };
}

function link(node: AeDiagramNodeLayout) {
  const source = sourceNodes.value.get(node.id);
  return resolveLinkTarget(linkComponent.value, { to: source?.to, href: node.href }, "div");
}

function related(key: string, kind: "node" | "edge"): "" | undefined {
  if (!hood.value) return undefined;
  return (kind === "node" ? hood.value.nodes : hood.value.edges).has(key) ? "" : undefined;
}

function nodeIdOf(target: EventTarget | null): string | null {
  return target instanceof Element
    ? (target.closest<HTMLElement>(".ae-diagram__node")?.dataset.id ?? null)
    : null;
}

function onPointerLeave(event: PointerEvent): void {
  if (!(event.currentTarget as HTMLElement).contains(document.activeElement)) focusId.value = null;
}

function onFocusOut(event: FocusEvent): void {
  if (!nodeIdOf(event.relatedTarget)) focusId.value = null;
}

function onClick(node: AeDiagramNodeLayout, event: MouseEvent): void {
  emit("node-click", sourceNodes.value.get(node.id) ?? node, event);
}
</script>

<template>
  <figure class="ae-diagram" :aria-labelledby="caption ? captionId : undefined">
    <figcaption v-if="caption" :id="captionId" class="ae-diagram__caption">
      {{ caption }}
    </figcaption>
    <div v-if="nodes.length === 0" class="ae-empty">
      <p class="ae-empty__title">{{ AE_DIAGRAM_DEFAULT_EMPTY_TITLE }}</p>
      <p class="ae-empty__text">{{ AE_DIAGRAM_DEFAULT_EMPTY_TEXT }}</p>
    </div>
    <div v-else-if="error" class="ae-alert ae-alert--danger" role="alert">
      <strong>Diagram unavailable</strong>
      <p>{{ error }}</p>
    </div>
    <div
      v-else-if="!layout"
      class="ae-diagram__skeleton"
      role="status"
      :aria-label="AE_DIAGRAM_DEFAULT_LOADING_LABEL"
    >
      <div v-for="i in 3" :key="i" class="ae-skeleton"></div>
    </div>
    <template v-else>
      <div class="ae-diagram__viewport" role="group" :aria-label="name" tabindex="0">
        <div
          class="ae-diagram__canvas"
          :style="{ width: `${layout.width}px`, height: `${layout.height}px` }"
          :data-focus="focusId ?? undefined"
          @pointerover="focusId = nodeIdOf($event.target)"
          @pointerleave="onPointerLeave"
          @focusin="focusId = nodeIdOf($event.target)"
          @focusout="onFocusOut"
        >
          <div
            v-for="group in layout.groups"
            :key="group.id"
            class="ae-diagram__group"
            :data-depth="group.depth"
            :style="box(group)"
          >
            <span class="ae-diagram__group-label"
              >{{ group.label
              }}<span v-if="group.sub" class="ae-diagram__group-sub">{{ group.sub }}</span></span
            >
          </div>
          <svg
            class="ae-diagram__edges"
            :width="layout.width"
            :height="layout.height"
            aria-hidden="true"
          >
            <g
              v-for="edge in layout.edges"
              :key="edge.id"
              :class="[
                'ae-diagram__edge',
                edge.tone && edge.tone !== 'default' ? `ae-diagram__edge--${edge.tone}` : undefined,
                edge.dashed ? 'ae-diagram__edge--dashed' : undefined,
              ]"
              :data-edge="edge.id"
              :data-related="related(edge.id, 'edge')"
            >
              <path class="ae-diagram__line" :d="edge.path" />
              <path class="ae-diagram__arrow" :d="edge.arrow" />
            </g>
          </svg>
          <template v-for="edge in layout.edges" :key="`label-${edge.id}`">
            <span
              v-if="edge.label && edge.labelX !== undefined"
              class="ae-diagram__edge-label"
              :data-edge="edge.id"
              :data-depth="edge.labelDepth"
              :data-related="related(edge.id, 'edge')"
              aria-hidden="true"
              :style="{ left: `${edge.labelX}px`, top: `${edge.labelY}px` }"
              >{{ edge.label }}</span
            >
          </template>
          <component
            :is="link(node).component"
            v-for="node in layout.nodes"
            :key="node.id"
            v-bind="link(node).attrs"
            :class="[
              'ae-diagram__node',
              node.emphasis === 'current' ? 'ae-diagram__node--current' : undefined,
            ]"
            :data-id="node.id"
            :data-related="related(node.id, 'node')"
            :aria-current="
              node.emphasis === 'current' && link(node).component !== 'div' ? 'page' : undefined
            "
            :title="node.sub ? `${node.label}, ${node.sub}` : node.label"
            :style="box(node)"
            @click="onClick(node, $event)"
          >
            <i v-if="node.icon" :class="`ae-i ae-i-${node.icon}`" aria-hidden="true"></i>
            <span class="ae-diagram__text">
              <span class="ae-diagram__label">{{ node.label }}</span>
              <span v-if="node.sub || node.badge" class="ae-diagram__subline">
                <span v-if="node.sub" class="ae-diagram__sub">{{ node.sub }}</span>
                <span
                  v-if="node.badge"
                  :class="[
                    'ae-badge ae-badge--sm',
                    node.badge.tone && node.badge.tone !== 'neutral'
                      ? `ae-badge--${node.badge.tone}`
                      : undefined,
                  ]"
                  >{{ node.badge.text }}</span
                >
              </span>
            </span>
            <span v-if="node.status" :class="`ae-status ae-status--${node.status}`">
              <span class="ae-visually-hidden">{{ node.status }}</span>
            </span>
          </component>
        </div>
      </div>
      <ul v-if="descriptions.length" class="ae-visually-hidden" :aria-label="`${name} connections`">
        <li v-for="(line, i) in descriptions" :key="i">{{ line }}</li>
      </ul>
    </template>
  </figure>
</template>
