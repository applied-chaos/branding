import type { AeHandle } from "@applied-entropy/core";
import { markInitialized, queryAllMatching, type AeInitContext } from "./lifecycle.js";

export interface AeAutoGrowOptions {
  maxHeight?: number;
}

export interface AeAutoGrowHandle extends AeHandle<AeAutoGrowOptions> {
  resize: () => void;
}

const DEFAULT_MAX_HEIGHT = 320;
const boundGrowRoots = new WeakMap<EventTarget, { count: number; controller: AbortController }>();

function resolveMaxHeight(textarea: HTMLTextAreaElement, explicit?: number): number {
  if (explicit !== undefined && Number.isFinite(explicit) && explicit > 0) {
    return explicit;
  }
  const attr = Number(textarea.dataset.maxHeight);
  if (Number.isFinite(attr) && attr > 0) {
    return attr;
  }
  const computed = Number.parseFloat(getComputedStyle(textarea).maxHeight);
  if (Number.isFinite(computed) && computed > 0) {
    return computed;
  }
  return DEFAULT_MAX_HEIGHT;
}

export function resizeAutoGrowTextarea(textarea: HTMLTextAreaElement, maxHeight?: number): void {
  const limit = resolveMaxHeight(textarea, maxHeight);
  const style = getComputedStyle(textarea);
  const borderHeight =
    (Number.parseFloat(style.borderTopWidth) || 0) +
    (Number.parseFloat(style.borderBottomWidth) || 0);
  const minHeight = Number.parseFloat(style.minHeight) || 76;

  textarea.style.height = "auto";
  const measured = textarea.scrollHeight + borderHeight;
  const nextHeight = Math.min(limit, Math.max(minHeight, measured));
  textarea.style.height = `${nextHeight}px`;
  textarea.style.overflowY = measured > limit ? "auto" : "hidden";
}

export function createAutoGrow(
  textarea: HTMLTextAreaElement,
  options: AeAutoGrowOptions = {},
): AeAutoGrowHandle {
  let current: AeAutoGrowOptions = { ...options };
  const controller = new AbortController();

  const resize = (): void => {
    resizeAutoGrowTextarea(textarea, current.maxHeight);
  };

  textarea.addEventListener("input", resize, { signal: controller.signal });
  resize();

  return {
    resize,
    update(nextOptions?: Partial<AeAutoGrowOptions>) {
      if (nextOptions) {
        current = { ...current, ...nextOptions };
      }
      resize();
    },
    destroy() {
      controller.abort();
      textarea.style.removeProperty("height");
      textarea.style.removeProperty("overflow-y");
    },
  };
}

export function initAutoGrow(root: ParentNode, _context: AeInitContext): () => void {
  for (const textarea of queryAllMatching<HTMLTextAreaElement>(
    root,
    "textarea[data-ae-autogrow]",
  )) {
    markInitialized(textarea, "autogrow");
    resizeAutoGrowTextarea(textarea);
  }

  const target: EventTarget = root;
  const existing = boundGrowRoots.get(target);
  if (existing) {
    existing.count += 1;
    return () => {
      existing.count -= 1;
      if (existing.count <= 0) {
        existing.controller.abort();
        boundGrowRoots.delete(target);
      }
    };
  }

  const controller = new AbortController();
  const entry = { count: 1, controller };
  boundGrowRoots.set(target, entry);

  target.addEventListener(
    "input",
    (event) => {
      const rawTarget = event.target;
      if (rawTarget instanceof HTMLTextAreaElement && rawTarget.matches("[data-ae-autogrow]")) {
        resizeAutoGrowTextarea(rawTarget);
      }
    },
    { signal: controller.signal },
  );

  return () => {
    entry.count -= 1;
    if (entry.count <= 0) {
      controller.abort();
      boundGrowRoots.delete(target);
    }
  };
}
