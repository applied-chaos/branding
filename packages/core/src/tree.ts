import type { AeIconName } from "./icons.generated.js";

export type AeTreeNodeKind = "folder" | "file";

export interface AeTreeNode {
  id: string;
  label: string;
  kind?: AeTreeNodeKind;
  icon?: AeIconName;
  children?: readonly AeTreeNode[];
  disabled?: boolean;
  mono?: boolean;
}

export interface AeFlatTreeItem {
  id: string;
  label: string;
  kind: AeTreeNodeKind;
  depth: number;
  parentId: string | null;
  expanded: boolean;
  hasChildren: boolean;
  disabled: boolean;
  icon?: AeIconName;
  mono?: boolean;
}

export type AeTreeNavigationAction =
  | { type: "focus"; id: string }
  | { type: "expand"; id: string }
  | { type: "collapse"; id: string }
  | { type: "select"; id: string }
  | { type: "rename"; id: string }
  | { type: "none" };

export type AeRenameValidationReason = "empty" | "invalid-chars" | "unchanged";

export interface AeRenameValidationResult {
  valid: boolean;
  value: string;
  reason?: AeRenameValidationReason;
}

const INVALID_NAME_CHARS = /[/\\\0]/;

export function isTreeFolder(node: AeTreeNode): boolean {
  return node.kind === "folder" || node.children !== undefined;
}

export function flattenVisibleTree(
  nodes: readonly AeTreeNode[],
  expandedIds: ReadonlySet<string>,
): AeFlatTreeItem[] {
  const result: AeFlatTreeItem[] = [];

  const visit = (list: readonly AeTreeNode[], depth: number, parentId: string | null) => {
    for (const node of list) {
      const folder = isTreeFolder(node);
      const hasChildren = Boolean(node.children && node.children.length > 0);
      const expanded = folder && expandedIds.has(node.id);
      result.push({
        id: node.id,
        label: node.label,
        kind: folder ? "folder" : "file",
        depth,
        parentId,
        expanded,
        hasChildren,
        disabled: Boolean(node.disabled),
        ...(node.icon !== undefined ? { icon: node.icon } : {}),
        ...(node.mono !== undefined ? { mono: node.mono } : {}),
      });
      if (expanded && node.children && node.children.length > 0) {
        visit(node.children, depth + 1, node.id);
      }
    }
  };

  visit(nodes, 0, null);
  return result;
}

export function toggleTreeExpanded(
  expandedIds: ReadonlySet<string>,
  id: string,
  expanded?: boolean,
): Set<string> {
  const next = new Set(expandedIds);
  const shouldExpand = expanded ?? !next.has(id);
  if (shouldExpand) {
    next.add(id);
  } else {
    next.delete(id);
  }
  return next;
}

export function resolveTreeKeyAction(
  items: readonly AeFlatTreeItem[],
  activeId: string,
  key: string,
): AeTreeNavigationAction {
  const index = items.findIndex((item) => item.id === activeId);
  if (index === -1) {
    return { type: "none" };
  }
  const current = items[index]!;

  if (key === "ArrowDown") {
    const next = items[Math.min(items.length - 1, index + 1)];
    return next ? { type: "focus", id: next.id } : { type: "none" };
  }
  if (key === "ArrowUp") {
    const prev = items[Math.max(0, index - 1)];
    return prev ? { type: "focus", id: prev.id } : { type: "none" };
  }
  if (key === "Home") {
    const first = items[0];
    return first ? { type: "focus", id: first.id } : { type: "none" };
  }
  if (key === "End") {
    const last = items[items.length - 1];
    return last ? { type: "focus", id: last.id } : { type: "none" };
  }
  if (key === "ArrowRight") {
    if (current.kind !== "folder") {
      return { type: "none" };
    }
    if (!current.expanded) {
      return { type: "expand", id: current.id };
    }
    const next = items[index + 1];
    if (next && next.parentId === current.id) {
      return { type: "focus", id: next.id };
    }
    return { type: "none" };
  }
  if (key === "ArrowLeft") {
    if (current.kind === "folder" && current.expanded) {
      return { type: "collapse", id: current.id };
    }
    if (current.parentId !== null) {
      return { type: "focus", id: current.parentId };
    }
    return { type: "none" };
  }
  if (key === "F2") {
    return current.disabled ? { type: "none" } : { type: "rename", id: current.id };
  }
  if (key === "Enter" && current.kind === "file") {
    return current.disabled ? { type: "none" } : { type: "select", id: current.id };
  }
  return { type: "none" };
}

export function getRenameSelectionEnd(name: string): number {
  const dot = name.lastIndexOf(".");
  return dot > 0 ? dot : name.length;
}

export function validateTreeNodeName(
  nextRaw: string,
  previousName: string,
): AeRenameValidationResult {
  const value = nextRaw.trim();
  if (value.length === 0) {
    return { valid: false, value: "", reason: "empty" };
  }
  if (INVALID_NAME_CHARS.test(value)) {
    return { valid: false, value, reason: "invalid-chars" };
  }
  if (value === previousName) {
    return { valid: false, value, reason: "unchanged" };
  }
  return { valid: true, value };
}

export function renameTreeNode(
  nodes: readonly AeTreeNode[],
  id: string,
  newLabel: string,
): AeTreeNode[] {
  return nodes.map((node) => {
    const nextChildren = node.children ? renameTreeNode(node.children, id, newLabel) : undefined;
    if (node.id === id) {
      return {
        ...node,
        label: newLabel,
        ...(nextChildren !== undefined ? { children: nextChildren } : {}),
      };
    }
    if (nextChildren !== undefined && nextChildren !== node.children) {
      return {
        ...node,
        children: nextChildren,
      };
    }
    return node;
  });
}
