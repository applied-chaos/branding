import type { AeHandle } from "@applied-entropy/core";
import {
  AE_DIAGRAM_DEFAULT_EMPTY_TEXT,
  AE_DIAGRAM_DEFAULT_EMPTY_TITLE,
  AE_DIAGRAM_DEFAULT_LOADING_LABEL,
  describeDiagramEdges,
  diagramNeighbourhood,
  layoutDiagram,
  type AeDiagramData,
  type AeDiagramEdgeLayout,
  type AeDiagramLayout,
  type AeDiagramNodeLayout,
} from "@applied-entropy/core/diagram";

export type { AeDiagramData };

export type AeDiagramHandle = AeHandle<AeDiagramData>;

const SVG_NS = "http://www.w3.org/2000/svg";
const SKELETON_COUNT = 3;

function htmlEl<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className?: string,
  text?: string,
): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined) el.textContent = text;
  return el;
}

function svgEl(tag: string, attrs: Record<string, string>): SVGElement {
  const el = document.createElementNS(SVG_NS, tag) as SVGElement;
  for (const [key, val] of Object.entries(attrs)) el.setAttribute(key, val);
  return el;
}

function place(el: HTMLElement, box: { x: number; y: number; width: number; height: number }) {
  el.style.left = `${box.x}px`;
  el.style.top = `${box.y}px`;
  el.style.width = `${box.width}px`;
  el.style.height = `${box.height}px`;
}

function captionText(figure: HTMLElement): string {
  return figure.querySelector("figcaption")?.textContent?.trim() || "Diagram";
}

function buildNode(node: AeDiagramNodeLayout): HTMLElement {
  const el = node.href ? htmlEl("a") : htmlEl("div");
  if (node.href) (el as HTMLAnchorElement).href = node.href;
  el.className = `ae-diagram__node${node.emphasis === "current" ? " ae-diagram__node--current" : ""}`;
  el.dataset.id = node.id;
  if (node.emphasis === "current" && node.href) el.setAttribute("aria-current", "page");
  el.title = node.sub ? `${node.label}, ${node.sub}` : node.label;
  place(el, node);
  if (node.icon) {
    const icon = htmlEl("i", `ae-i ae-i-${node.icon}`);
    icon.setAttribute("aria-hidden", "true");
    el.append(icon);
  }
  const text = htmlEl("span", "ae-diagram__text");
  text.append(htmlEl("span", "ae-diagram__label", node.label));
  if (node.sub || node.badge) {
    const subline = htmlEl("span", "ae-diagram__subline");
    if (node.sub) subline.append(htmlEl("span", "ae-diagram__sub", node.sub));
    if (node.badge) {
      const tone =
        node.badge.tone && node.badge.tone !== "neutral" ? ` ae-badge--${node.badge.tone}` : "";
      subline.append(htmlEl("span", `ae-badge ae-badge--sm${tone}`, node.badge.text));
    }
    text.append(subline);
  }
  el.append(text);
  if (node.status) {
    const status = htmlEl("span", `ae-status ae-status--${node.status}`);
    status.append(htmlEl("span", "ae-visually-hidden", node.status));
    el.append(status);
  }
  return el;
}

function buildEdge(edge: AeDiagramEdgeLayout): SVGElement {
  const tone = edge.tone && edge.tone !== "default" ? ` ae-diagram__edge--${edge.tone}` : "";
  const g = svgEl("g", {
    class: `ae-diagram__edge${tone}${edge.dashed ? " ae-diagram__edge--dashed" : ""}`,
    "data-edge": edge.id,
  });
  g.append(
    svgEl("path", { class: "ae-diagram__line", d: edge.path }),
    svgEl("path", { class: "ae-diagram__arrow", d: edge.arrow }),
  );
  return g;
}

function buildCanvas(layout: AeDiagramLayout): HTMLElement {
  const canvas = htmlEl("div", "ae-diagram__canvas");
  canvas.style.width = `${layout.width}px`;
  canvas.style.height = `${layout.height}px`;

  for (const group of layout.groups) {
    const el = htmlEl("div", "ae-diagram__group");
    el.dataset.depth = String(group.depth);
    place(el, group);
    const label = htmlEl("span", "ae-diagram__group-label", group.label);
    if (group.sub) label.append(htmlEl("span", "ae-diagram__group-sub", group.sub));
    el.append(label);
    canvas.append(el);
  }

  const svg = svgEl("svg", {
    class: "ae-diagram__edges",
    width: String(layout.width),
    height: String(layout.height),
    "aria-hidden": "true",
  });
  svg.append(...layout.edges.map(buildEdge));
  canvas.append(svg);

  for (const edge of layout.edges) {
    if (!edge.label || edge.labelX === undefined || edge.labelY === undefined) continue;
    const label = htmlEl("span", "ae-diagram__edge-label", edge.label);
    label.dataset.edge = edge.id;
    if (edge.labelDepth !== undefined) label.dataset.depth = String(edge.labelDepth);
    label.setAttribute("aria-hidden", "true");
    label.style.left = `${edge.labelX}px`;
    label.style.top = `${edge.labelY}px`;
    canvas.append(label);
  }

  canvas.append(...layout.nodes.map(buildNode));
  return canvas;
}

function highlight(canvas: HTMLElement, layout: AeDiagramLayout, nodeId: string | null): void {
  if (nodeId === null) {
    delete canvas.dataset.focus;
    canvas.querySelectorAll("[data-related]").forEach((el) => el.removeAttribute("data-related"));
    return;
  }
  const hood = diagramNeighbourhood(layout.edges, nodeId);
  canvas.dataset.focus = nodeId;
  canvas.querySelectorAll<HTMLElement | SVGElement>("[data-id], [data-edge]").forEach((el) => {
    const related = el.dataset.id
      ? hood.nodes.has(el.dataset.id)
      : hood.edges.has(el.dataset.edge ?? "");
    el.toggleAttribute("data-related", related);
  });
}

function attachHighlight(canvas: HTMLElement, layout: AeDiagramLayout): void {
  const nodeIdOf = (target: EventTarget | null) =>
    target instanceof Element
      ? (target.closest<HTMLElement>(".ae-diagram__node")?.dataset.id ?? null)
      : null;
  canvas.addEventListener("pointerover", (e) => highlight(canvas, layout, nodeIdOf(e.target)));
  canvas.addEventListener("pointerleave", () => {
    if (!canvas.contains(document.activeElement)) highlight(canvas, layout, null);
  });
  canvas.addEventListener("focusin", (e) => highlight(canvas, layout, nodeIdOf(e.target)));
  canvas.addEventListener("focusout", (e) => {
    if (!nodeIdOf(e.relatedTarget)) highlight(canvas, layout, null);
  });
}

function buildDiagram(
  figure: HTMLElement,
  data: AeDiagramData,
  layout: AeDiagramLayout,
): Element[] {
  const viewport = htmlEl("div", "ae-diagram__viewport");
  viewport.setAttribute("role", "group");
  viewport.setAttribute("aria-label", captionText(figure));
  viewport.tabIndex = 0;
  const canvas = buildCanvas(layout);
  attachHighlight(canvas, layout);
  viewport.append(canvas);

  const list = htmlEl("ul", "ae-visually-hidden");
  list.setAttribute("aria-label", `${captionText(figure)} connections`);
  for (const line of describeDiagramEdges(data)) list.append(htmlEl("li", undefined, line));
  return list.children.length > 0 ? [viewport, list] : [viewport];
}

function buildSkeleton(): Element {
  const skeleton = htmlEl("div", "ae-diagram__skeleton");
  skeleton.setAttribute("role", "status");
  skeleton.setAttribute("aria-label", AE_DIAGRAM_DEFAULT_LOADING_LABEL);
  for (let i = 0; i < SKELETON_COUNT; i++) skeleton.append(htmlEl("div", "ae-skeleton"));
  return skeleton;
}

function buildEmpty(): Element {
  const empty = htmlEl("div", "ae-empty");
  empty.append(
    htmlEl("p", "ae-empty__title", AE_DIAGRAM_DEFAULT_EMPTY_TITLE),
    htmlEl("p", "ae-empty__text", AE_DIAGRAM_DEFAULT_EMPTY_TEXT),
  );
  return empty;
}

function buildError(message: string): Element {
  const alert = htmlEl("div", "ae-alert ae-alert--danger");
  alert.setAttribute("role", "alert");
  alert.append(htmlEl("strong", undefined, "Diagram unavailable"), htmlEl("p", undefined, message));
  return alert;
}

/** Renders a diagram inside `figure`, keeping its figcaption and JSON script. */
export function mountDiagram(figure: HTMLElement, data: AeDiagramData): AeDiagramHandle {
  let current = data;
  let rendered: Element[] = [];
  let run = 0;

  const show = (parts: Element[]): void => {
    rendered.forEach((el) => el.remove());
    rendered = parts;
    figure.append(...parts);
  };

  const render = (next: AeDiagramData): void => {
    const token = ++run;
    if (!next.nodes?.length) {
      show([buildEmpty()]);
      return;
    }
    show([buildSkeleton()]);
    layoutDiagram(next).then(
      (layout) => {
        if (token === run) show(buildDiagram(figure, next, layout));
      },
      (error: unknown) => {
        if (token === run)
          show([buildError(error instanceof Error ? error.message : String(error))]);
      },
    );
  };

  render(current);

  return {
    update(nextData?: Partial<AeDiagramData>) {
      if (run < 0) return;
      if (nextData) current = { ...current, ...nextData };
      render(current);
    },
    destroy() {
      run = -1;
      rendered.forEach((el) => el.remove());
      rendered = [];
    },
  };
}

function readDiagramData(figure: HTMLElement): AeDiagramData | string {
  const raw = figure.querySelector('script[type="application/json"]')?.textContent ?? "";
  try {
    const parsed: unknown = JSON.parse(raw);
    return parsed && typeof parsed === "object"
      ? (parsed as AeDiagramData)
      : "Diagram data must be a JSON object.";
  } catch {
    return "Diagram data is not valid JSON.";
  }
}

/** Mounts every `[data-ae-diagram]` figure under `root`. */
export function initDiagrams(root: ParentNode = document): AeHandle {
  const handles: AeDiagramHandle[] = [];
  const figures = [
    ...(root instanceof HTMLElement && root.matches("[data-ae-diagram]") ? [root] : []),
    ...root.querySelectorAll<HTMLElement>("[data-ae-diagram]"),
  ];
  for (const figure of figures) {
    const data = readDiagramData(figure);
    if (typeof data === "string") {
      figure.append(buildError(data));
      handles.push({ update() {}, destroy: () => figure.querySelector(".ae-alert")?.remove() });
    } else {
      handles.push(mountDiagram(figure, data));
    }
  }
  return {
    update() {
      handles.forEach((h) => h.update());
    },
    destroy() {
      handles.forEach((h) => h.destroy());
      handles.length = 0;
    },
  };
}
