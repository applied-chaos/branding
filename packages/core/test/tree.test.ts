import { describe, expect, it } from "vitest";
import {
  flattenVisibleTree,
  getRenameSelectionEnd,
  isTreeFolder,
  renameTreeNode,
  resolveTreeKeyAction,
  toggleTreeExpanded,
  validateTreeNodeName,
  type AeTreeNode,
} from "../src/index.js";

const SAMPLE_TREE: AeTreeNode[] = [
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
        ],
      },
      {
        id: "scripts",
        label: "scripts",
        children: [{ id: "prefill", label: "prefill.sh", icon: "terminal-2" }],
      },
      { id: "readme", label: "README.md", icon: "file-text" },
    ],
  },
];

describe("Headless Core: tree helpers", () => {
  it("flattens visible nodes with depth and parent references based on expanded ids", () => {
    expect(isTreeFolder(SAMPLE_TREE[0]!)).toBe(true);
    expect(isTreeFolder({ id: "f", label: "a.txt" })).toBe(false);
    expect(isTreeFolder({ id: "d", label: "empty", kind: "folder" })).toBe(true);

    const collapsed = flattenVisibleTree(SAMPLE_TREE, new Set());
    expect(collapsed.map((n) => [n.id, n.depth, n.parentId, n.expanded])).toEqual([
      ["lancache", 0, null, false],
    ]);

    const open = flattenVisibleTree(SAMPLE_TREE, new Set(["lancache", "config"]));
    expect(open.map((n) => [n.id, n.depth, n.parentId, n.expanded, n.kind])).toEqual([
      ["lancache", 0, null, true, "folder"],
      ["config", 1, "lancache", true, "folder"],
      ["env", 2, "config", false, "file"],
      ["nginx", 2, "config", false, "file"],
      ["scripts", 1, "lancache", false, "folder"],
      ["readme", 1, "lancache", false, "file"],
    ]);

    const toggled = toggleTreeExpanded(new Set(["lancache"]), "scripts");
    expect(toggled.has("scripts")).toBe(true);
    expect(toggleTreeExpanded(toggled, "scripts").has("scripts")).toBe(false);
    expect(toggleTreeExpanded(toggled, "scripts", true).has("scripts")).toBe(true);
  });

  it("resolves WAI-ARIA keyboard navigation actions across visible items", () => {
    const items = flattenVisibleTree(SAMPLE_TREE, new Set(["lancache", "config"]));

    expect(resolveTreeKeyAction(items, "lancache", "ArrowDown")).toEqual({
      type: "focus",
      id: "config",
    });
    expect(resolveTreeKeyAction(items, "readme", "ArrowDown")).toEqual({
      type: "focus",
      id: "readme",
    });
    expect(resolveTreeKeyAction(items, "config", "ArrowUp")).toEqual({
      type: "focus",
      id: "lancache",
    });
    expect(resolveTreeKeyAction(items, "lancache", "ArrowUp")).toEqual({
      type: "focus",
      id: "lancache",
    });
    expect(resolveTreeKeyAction(items, "nginx", "Home")).toEqual({
      type: "focus",
      id: "lancache",
    });
    expect(resolveTreeKeyAction(items, "lancache", "End")).toEqual({
      type: "focus",
      id: "readme",
    });

    // ArrowRight on collapsed folder expands it; on expanded folder moves to first child; on file does nothing.
    expect(resolveTreeKeyAction(items, "scripts", "ArrowRight")).toEqual({
      type: "expand",
      id: "scripts",
    });
    expect(resolveTreeKeyAction(items, "config", "ArrowRight")).toEqual({
      type: "focus",
      id: "env",
    });
    expect(resolveTreeKeyAction(items, "nginx", "ArrowRight")).toEqual({ type: "none" });

    // ArrowLeft on expanded folder collapses it; on child or collapsed folder moves to parent; on root does nothing.
    expect(resolveTreeKeyAction(items, "config", "ArrowLeft")).toEqual({
      type: "collapse",
      id: "config",
    });
    expect(resolveTreeKeyAction(items, "nginx", "ArrowLeft")).toEqual({
      type: "focus",
      id: "config",
    });
    expect(resolveTreeKeyAction(items, "scripts", "ArrowLeft")).toEqual({
      type: "focus",
      id: "lancache",
    });

    const rootCollapsed = flattenVisibleTree(SAMPLE_TREE, new Set());
    expect(resolveTreeKeyAction(rootCollapsed, "lancache", "ArrowLeft")).toEqual({ type: "none" });

    // F2 renames; Enter selects files.
    expect(resolveTreeKeyAction(items, "nginx", "F2")).toEqual({ type: "rename", id: "nginx" });
    expect(resolveTreeKeyAction(items, "nginx", "Enter")).toEqual({ type: "select", id: "nginx" });
    expect(resolveTreeKeyAction(items, "config", "Enter")).toEqual({ type: "none" });
  });

  it("computes rename selection range, validates names, and immutably renames nodes", () => {
    expect(getRenameSelectionEnd("nginx.conf")).toBe(5);
    expect(getRenameSelectionEnd("docker-compose.prod.yml")).toBe(19);
    expect(getRenameSelectionEnd(".env")).toBe(4);
    expect(getRenameSelectionEnd("README")).toBe(6);

    expect(validateTreeNodeName("  proxy.conf  ", "nginx.conf")).toEqual({
      valid: true,
      value: "proxy.conf",
    });
    expect(validateTreeNodeName("   ", "nginx.conf")).toEqual({
      valid: false,
      value: "",
      reason: "empty",
    });
    expect(validateTreeNodeName("bad/name.conf", "nginx.conf")).toEqual({
      valid: false,
      value: "bad/name.conf",
      reason: "invalid-chars",
    });
    expect(validateTreeNodeName("nginx.conf", "nginx.conf")).toEqual({
      valid: false,
      value: "nginx.conf",
      reason: "unchanged",
    });

    const renamed = renameTreeNode(SAMPLE_TREE, "nginx", "proxy.conf");
    expect(renamed[0]?.children?.[0]?.children?.[1]?.label).toBe("proxy.conf");
    expect(SAMPLE_TREE[0]?.children?.[0]?.children?.[1]?.label).toBe("nginx.conf");
  });
});
