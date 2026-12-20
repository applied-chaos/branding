import { describe, expect, it } from "vitest";
import {
  AE_DIAGRAM_NODE_HEIGHT,
  AE_DIAGRAM_NODE_WIDTH,
  describeDiagramEdges,
  diagramNeighbourhood,
  layoutDiagram,
  validateDiagram,
  type AeDiagramBox,
  type AeDiagramData,
} from "../src/diagram.js";

const network: AeDiagramData = {
  groups: [
    { id: "vnet", label: "apps", sub: "VXLAN 4012" },
    { id: "inner", label: "web tier", parent: "vnet" },
  ],
  nodes: [
    { id: "internet", label: "Internet", icon: "world" },
    { id: "gw", label: "Gateway", group: "vnet" },
    { id: "vm1", label: "web-1", group: "inner", status: "online" },
    { id: "vm2", label: "web-2", group: "inner", status: "degraded" },
    { id: "db", label: "postgres" },
  ],
  edges: [
    { from: "internet", to: "gw", label: "443/tcp" },
    { from: "gw", to: "vm1", label: "http" },
    { from: "gw", to: "vm2", dashed: true },
    { from: "vm1", to: "db", tone: "warning", label: "5432" },
  ],
};

const inside = (inner: AeDiagramBox, outer: AeDiagramBox) =>
  inner.x >= outer.x &&
  inner.y >= outer.y &&
  inner.x + inner.width <= outer.x + outer.width &&
  inner.y + inner.height <= outer.y + outer.height;

describe("@applied-entropy/core/diagram", () => {
  it("lays out fixed-size nodes, nested groups that contain their children, and routed edges", async () => {
    const layout = await layoutDiagram(network);

    expect(layout.direction).toBe("right");
    expect(layout.nodes.map((n) => n.id)).toEqual(["internet", "gw", "vm1", "vm2", "db"]);
    for (const node of layout.nodes) {
      expect(node.width).toBe(AE_DIAGRAM_NODE_WIDTH);
      expect(node.height).toBe(AE_DIAGRAM_NODE_HEIGHT);
      expect(node.x + node.width).toBeLessThanOrEqual(layout.width);
      expect(node.y + node.height).toBeLessThanOrEqual(layout.height);
    }

    const byId = new Map([...layout.groups, ...layout.nodes].map((b) => [b.id, b]));
    expect(layout.groups.map((g) => [g.id, g.depth])).toEqual([
      ["vnet", 0],
      ["inner", 1],
    ]);
    expect(inside(byId.get("gw")!, byId.get("vnet")!)).toBe(true);
    expect(inside(byId.get("inner")!, byId.get("vnet")!)).toBe(true);
    expect(inside(byId.get("vm1")!, byId.get("inner")!)).toBe(true);
    expect(inside(byId.get("internet")!, byId.get("vnet")!)).toBe(false);

    // Layered RIGHT: each edge flows left to right.
    expect(byId.get("internet")!.x).toBeLessThan(byId.get("gw")!.x);
    expect(byId.get("gw")!.x).toBeLessThan(byId.get("vm1")!.x);

    expect(layout.edges).toHaveLength(4);
    for (const edge of layout.edges) {
      expect(edge.path).toMatch(/^M[\d.]+ [\d.]+( L[\d.]+ [\d.]+)+$/);
      expect(edge.arrow).toMatch(/^M.+Z$/);
      // Orthogonal: consecutive points share an x or a y.
      const pts = [...edge.path.matchAll(/([\d.]+) ([\d.]+)/g)].map((m) => [+m[1]!, +m[2]!]);
      for (let i = 1; i < pts.length; i++) {
        const [ax, ay] = pts[i - 1]!;
        const [bx, by] = pts[i]!;
        expect(ax === bx || ay === by).toBe(true);
      }
    }

    // Edge into a nested node ends at that node's left edge (absolute coordinates).
    const toVm1 = layout.edges.find((e) => e.to === "vm1")!;
    const tip = toVm1.arrow.match(/^M([\d.]+) ([\d.]+)/)!;
    expect(Number(tip[1])).toBeCloseTo(byId.get("vm1")!.x, 0);

    const labelled = layout.edges.find((e) => e.label === "443/tcp")!;
    expect(labelled.labelX).toBeGreaterThan(byId.get("internet")!.x + AE_DIAGRAM_NODE_WIDTH - 1);
    expect(labelled.labelX).toBeLessThan(byId.get("gw")!.x + 1);
    expect(layout.edges.find((e) => e.label === "5432")!.labelDepth).toBeUndefined();
    expect(toVm1.labelDepth).toBe(1);
    expect(layout.edges.find((e) => e.to === "vm2")!.labelX).toBeUndefined();
  });

  it("flows top to bottom when direction is down", async () => {
    const layout = await layoutDiagram({
      direction: "down",
      nodes: [
        { id: "a", label: "A" },
        { id: "b", label: "B" },
      ],
      edges: [{ from: "a", to: "b" }],
    });
    const [a, b] = layout.nodes;
    expect(a!.y + a!.height).toBeLessThan(b!.y);
  });

  it("reports invalid data and refuses to lay it out", async () => {
    const bad: AeDiagramData = {
      groups: [
        { id: "g1", label: "one", parent: "g2" },
        { id: "g2", label: "two", parent: "g1" },
      ],
      nodes: [
        { id: "a", label: "A", group: "nope" },
        { id: "a", label: "A again" },
      ],
      edges: [{ from: "a", to: "ghost" }],
    };
    const errors = validateDiagram(bad);
    expect(errors.join("\n")).toContain('Duplicate id "a"');
    expect(errors.join("\n")).toContain('unknown group "nope"');
    expect(errors.join("\n")).toContain('unknown id "ghost"');
    expect(errors.join("\n")).toContain("nested inside itself");
    await expect(layoutDiagram(bad)).rejects.toThrow('unknown id "ghost"');
    expect(validateDiagram(network)).toEqual([]);
  });

  it("describes edges as text and finds a node's neighbourhood", async () => {
    expect(describeDiagramEdges(network)).toEqual([
      "Internet → Gateway: 443/tcp",
      "Gateway → web-1: http",
      "Gateway → web-2",
      "web-1 → postgres: 5432",
    ]);
    const layout = await layoutDiagram(network);
    const hood = diagramNeighbourhood(layout.edges, "gw");
    expect([...hood.nodes].sort()).toEqual(["gw", "internet", "vm1", "vm2"]);
    expect(hood.edges.size).toBe(3);
  });

  it("lays out an empty diagram without throwing", async () => {
    const layout = await layoutDiagram({});
    expect(layout.nodes).toEqual([]);
    expect(layout.edges).toEqual([]);
  });
});
