import { bindBreadcrumbTitles } from "@applied-entropy/core";
import { markInitialized, queryAllMatching, type AeInitContext } from "./lifecycle.js";

export function initBreadcrumbs(root: ParentNode, _context: AeInitContext): () => void {
  const unbind: Array<() => void> = [];
  for (const el of queryAllMatching<HTMLElement>(root, ".ae-breadcrumb")) {
    if (markInitialized(el, "breadcrumb")) {
      unbind.push(bindBreadcrumbTitles(el));
    }
  }
  return () => unbind.forEach((stop) => stop());
}
