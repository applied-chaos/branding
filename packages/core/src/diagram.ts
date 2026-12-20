import ELK from "elkjs/lib/elk.bundled.js";
import type { ElkExtendedEdge, ElkNode } from "elkjs/lib/elk-api";
import type { AeTone } from "./types.js";

export const AE_DIAGRAM_DIRECTIONS = ["right", "down"] as const;
export type AeDiagramDirection = (typeof AE_DIAGRAM_DIRECTIONS)[number];

export const AE_DIAGRAM_STATUSES = [
  "online",
  "degraded",
  "down",
  "maintenance",
  "offline",
] as const;
export type AeDiagramStatus = (typeof AE_DIAGRAM_STATUSES)[number];

export const AE_DIAGRAM_EDGE_TONES = ["default", "muted", "warning", "danger"] as const;
export type AeDiagramEdgeTone = (typeof AE_DIAGRAM_EDGE_TONES)[number];

export const AE_DIAGRAM_NODE_WIDTH = 216;
export const AE_DIAGRAM_NODE_HEIGHT = 56;
export const AE_DIAGRAM_DEFAULT_LOADING_LABEL = "Loading diagram";
export const AE_DIAGRAM_DEFAULT_EMPTY_TITLE = "Nothing to show";
export const AE_DIAGRAM_DEFAULT_EMPTY_TEXT = "This diagram has no nodes yet.";

const GROUP_PADDING = "[top=40,left=16,bottom=16,right=16]";
const ARROW_LENGTH = 7;
const ARROW_HALF_WIDTH = 4;
const LABEL_HEIGHT = 18;

export interface AeDiagramGroup {
  id: string;
  label: string;
  sub?: string;
  parent?: string;
}

export interface AeDiagramBadge {
  tone?: AeTone;
  text: string;
}

export interface AeDiagramNode {
  id: string;
  label: string;
  sub?: string;
  icon?: string;
  href?: string;
  status?: AeDiagramStatus;
  badge?: AeDiagramBadge;
  group?: string;
  emphasis?: "current";
}

export interface AeDiagramEdge {
  from: string;
  to: string;
  label?: string;
  tone?: AeDiagramEdgeTone;
  dashed?: boolean;
}

export interface AeDiagramData {
  direction?: AeDiagramDirection;
  groups?: AeDiagramGroup[];
  nodes?: AeDiagramNode[];
  edges?: AeDiagramEdge[];
}

export interface AeDiagramBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

export type AeDiagramGroupLayout = AeDiagramGroup & AeDiagramBox & { depth: number };
export type AeDiagramNodeLayout = AeDiagramNode & AeDiagramBox;

export interface AeDiagramEdgeLayout extends AeDiagramEdge {
  id: string;
  /** SVG path data for the orthogonal route, ending at the arrow base. */
  path: string;
  /** SVG path data for the arrowhead triangle. */
  arrow: string;
  /** Centre of the edge label, when the edge has one. */
  labelX?: number;
  labelY?: number;
  /** Depth of the group the label sits on, so it can match that group's surface. */
  labelDepth?: number;
}

export interface AeDiagramLayout {
  width: number;
  height: number;
  direction: AeDiagramDirection;
  groups: AeDiagramGroupLayout[];
  nodes: AeDiagramNodeLayout[];
  edges: AeDiagramEdgeLayout[];
}

export interface AeDiagramNeighbourhood {
  nodes: Set<string>;
  edges: Set<string>;
}

/** Returns a list of problems; an empty list means the data can be laid out. */
export function validateDiagram(data: AeDiagramData): string[] {
  const errors: string[] = [];
  const groups = new Map((data.groups ?? []).map((g) => [g.id, g]));
  const ids = new Set<string>();
  for (const item of [...(data.groups ?? []), ...(data.nodes ?? [])]) {
    if (!item?.id) {
      errors.push("Every node and group needs an id.");
      continue;
    }
    if (ids.has(item.id)) {
      errors.push(`Duplicate id "${item.id}".`);
    }
    ids.add(item.id);
  }
  for (const group of data.groups ?? []) {
    if (group.parent !== undefined && !groups.has(group.parent)) {
      errors.push(`Group "${group.id}" has unknown parent "${group.parent}".`);
    }
    const seen = new Set<string>();
    for (let g: AeDiagramGroup | undefined = group; g?.parent; g = groups.get(g.parent)) {
      if (seen.has(g.id)) {
        errors.push(`Group "${group.id}" is nested inside itself.`);
        break;
      }
      seen.add(g.id);
    }
  }
  for (const node of data.nodes ?? []) {
    if (node.group !== undefined && !groups.has(node.group)) {
      errors.push(`Node "${node.id}" is in unknown group "${node.group}".`);
    }
  }
  for (const edge of data.edges ?? []) {
    for (const end of [edge.from, edge.to]) {
      if (!ids.has(end)) {
        errors.push(`Edge ${edge.from} → ${edge.to} refers to unknown id "${end}".`);
      }
    }
  }
  return errors;
}

export function edgeId(edge: AeDiagramEdge, index: number): string {
  return `${edge.from}->${edge.to}#${index}`;
}

/** One plain sentence per edge, e.g. "forgejo → apps network: VXLAN". */
export function describeDiagramEdges(data: AeDiagramData): string[] {
  const labels = new Map(
    [...(data.groups ?? []), ...(data.nodes ?? [])].map((item) => [item.id, item.label]),
  );
  return (data.edges ?? []).map((edge) => {
    const text = `${labels.get(edge.from) ?? edge.from} → ${labels.get(edge.to) ?? edge.to}`;
    return edge.label ? `${text}: ${edge.label}` : text;
  });
}

export function diagramNeighbourhood(
  edges: readonly AeDiagramEdgeLayout[],
  nodeId: string,
): AeDiagramNeighbourhood {
  const result: AeDiagramNeighbourhood = { nodes: new Set([nodeId]), edges: new Set() };
  for (const edge of edges) {
    if (edge.from === nodeId || edge.to === nodeId) {
      result.edges.add(edge.id);
      result.nodes.add(edge.from);
      result.nodes.add(edge.to);
    }
  }
  return result;
}

function estimateLabelWidth(text: string): number {
  // ponytail: average-glyph estimate at 12px; ELK only needs room, the label centres itself.
  return Math.ceil(text.length * 6.8) + 12;
}

function round(n: number): number {
  return Math.round(n * 10) / 10;
}

function routeEdge(points: Array<{ x: number; y: number }>): { path: string; arrow: string } {
  const end = points[points.length - 1]!;
  const prev = points[points.length - 2] ?? end;
  const dx = Math.sign(end.x - prev.x);
  const dy = Math.sign(end.y - prev.y);
  const base = { x: end.x - dx * ARROW_LENGTH, y: end.y - dy * ARROW_LENGTH };
  const line = [...points.slice(0, -1), base];
  const path = line.map((p, i) => `${i === 0 ? "M" : "L"}${round(p.x)} ${round(p.y)}`).join(" ");
  const wing = { x: -dy * ARROW_HALF_WIDTH, y: dx * ARROW_HALF_WIDTH };
  const arrow =
    `M${round(end.x)} ${round(end.y)} ` +
    `L${round(base.x + wing.x)} ${round(base.y + wing.y)} ` +
    `L${round(base.x - wing.x)} ${round(base.y - wing.y)} Z`;
  return { path, arrow };
}

/**
 * ELK reserves room for a HEAD label but puts it on whichever side it likes; pin it just
 * before the arrow, above (or beside, flowing down) the final segment so it reads as that edge's.
 */
function placeLabel(
  points: Array<{ x: number; y: number }>,
  text: string,
  groups: ReadonlyArray<AeDiagramBox & { depth: number }>,
): { labelX: number; labelY: number; labelDepth?: number } {
  const end = points[points.length - 1]!;
  const prev = points[points.length - 2] ?? end;
  const half = estimateLabelWidth(text) / 2;
  const gap = ARROW_LENGTH + 4;
  const horizontal = prev.y === end.y;
  const x = horizontal ? end.x - Math.sign(end.x - prev.x) * (half + gap) : end.x + half + 4;
  const y = horizontal
    ? end.y - LABEL_HEIGHT / 2 - 1
    : end.y - Math.sign(end.y - prev.y) * (LABEL_HEIGHT / 2 + gap);
  let depth: number | undefined;
  for (const g of groups) {
    if (x >= g.x && x <= g.x + g.width && y >= g.y && y <= g.y + g.height) {
      depth = Math.max(depth ?? -1, g.depth);
    }
  }
  return {
    labelX: round(x),
    labelY: round(y),
    ...(depth === undefined ? {} : { labelDepth: depth }),
  };
}

let elk: InstanceType<typeof ELK> | null = null;

/** Lays the diagram out with ELK (layered, orthogonal). Throws if the data is invalid. */
export async function layoutDiagram(data: AeDiagramData): Promise<AeDiagramLayout> {
  const errors = validateDiagram(data);
  if (errors.length > 0) {
    throw new Error(errors.join(" "));
  }
  const direction: AeDiagramDirection = data.direction === "down" ? "down" : "right";
  const groups = data.groups ?? [];
  const nodes = data.nodes ?? [];
  const edges = data.edges ?? [];

  // ELK reads spacing per compound node, so groups repeat the root's spacing.
  const spacing = {
    "elk.layered.spacing.nodeNodeBetweenLayers": "64",
    "elk.spacing.nodeNode": "28",
    "elk.spacing.edgeNode": "20",
    "elk.spacing.edgeEdge": "14",
    "elk.spacing.edgeLabel": "4",
  };
  const elkGroups = new Map<string, ElkNode>(
    groups.map((g) => [
      g.id,
      {
        id: g.id,
        layoutOptions: { ...spacing, "elk.padding": GROUP_PADDING },
        children: [],
        // Reserve room for the label so a sparse group never clips it.
        width: estimateLabelWidth(g.label) + 32,
        height: 64,
      },
    ]),
  );
  const root: ElkNode = {
    id: "__ae_root",
    layoutOptions: {
      "elk.algorithm": "layered",
      "elk.direction": direction === "down" ? "DOWN" : "RIGHT",
      "elk.edgeRouting": "ORTHOGONAL",
      "elk.hierarchyHandling": "INCLUDE_CHILDREN",
      ...spacing,
      "elk.layered.nodePlacement.strategy": "BRANDES_KOEPF",
      // Earliest possible layer, so siblings with the same parent line up.
      "elk.layered.layering.strategy": "LONGEST_PATH_SOURCE",
      "elk.padding": "[top=8,left=8,bottom=8,right=8]",
    },
    children: [],
    edges: [],
  };
  const parentOf = (id?: string): ElkNode => (id ? elkGroups.get(id)! : root);
  for (const g of groups) parentOf(g.parent).children!.push(elkGroups.get(g.id)!);
  for (const n of nodes) {
    parentOf(n.group).children!.push({
      id: n.id,
      width: AE_DIAGRAM_NODE_WIDTH,
      height: AE_DIAGRAM_NODE_HEIGHT,
    });
  }
  root.edges = edges.map((edge, i): ElkExtendedEdge => ({
    id: edgeId(edge, i),
    sources: [edge.from],
    targets: [edge.to],
    labels: edge.label
      ? [
          {
            text: edge.label,
            width: estimateLabelWidth(edge.label),
            height: LABEL_HEIGHT,
            layoutOptions: { "elk.edgeLabels.placement": "HEAD" },
          },
        ]
      : [],
  }));

  elk ??= new ELK();
  const result = await elk.layout(root);

  const boxes = new Map<string, AeDiagramBox & { depth: number }>();
  const walk = (node: ElkNode, ox: number, oy: number, depth: number): void => {
    for (const child of node.children ?? []) {
      const x = ox + (child.x ?? 0);
      const y = oy + (child.y ?? 0);
      boxes.set(child.id, { x, y, width: child.width ?? 0, height: child.height ?? 0, depth });
      walk(child, x, y, depth + 1);
    }
  };
  walk(result, 0, 0, 0);
  const box = (id: string) => boxes.get(id)!;
  const laidEdges = new Map((result.edges ?? []).map((e) => [e.id, e]));
  const offset = (container?: string) =>
    container && boxes.has(container) ? box(container) : { x: 0, y: 0 };

  const groupBoxes = groups.map((g) => box(g.id));

  return {
    width: Math.ceil(result.width ?? 0),
    height: Math.ceil(result.height ?? 0),
    direction,
    groups: groups.map((g) => ({ ...g, ...box(g.id) })).sort((a, b) => a.depth - b.depth),
    nodes: nodes.map((n) => {
      const { x, y, width, height } = box(n.id);
      return { ...n, x, y, width, height };
    }),
    edges: edges.map((edge, i) => {
      const laid = laidEdges.get(edgeId(edge, i))!;
      const container = (laid as ElkExtendedEdge & { container?: string }).container;
      const o = offset(container);
      const points = (laid.sections ?? []).flatMap((s, si) => [
        ...(si === 0 ? [s.startPoint] : []),
        ...(s.bendPoints ?? []),
        s.endPoint,
      ]);
      const abs = points.map((p) => ({ x: p.x + o.x, y: p.y + o.y }));
      return {
        ...edge,
        id: laid.id,
        ...routeEdge(abs),
        ...(edge.label ? placeLabel(abs, edge.label, groupBoxes) : {}),
      };
    }),
  };
}
