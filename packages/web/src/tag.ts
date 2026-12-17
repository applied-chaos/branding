import type { AeHandle } from "@applied-entropy/core";
import { markInitialized, queryAllMatching, type AeInitContext } from "./lifecycle.js";
import { announce } from "./liveRegion.js";

export interface AeTagOptions {
  selectable?: boolean;
  selected?: boolean;
  destroyOnRemove?: boolean;
  onChange?: (selected: boolean) => void;
  onRemove?: (tag: HTMLElement) => void;
}

export interface AeTagHandle extends AeHandle<AeTagOptions> {
  setSelected: (selected: boolean) => void;
  remove: () => boolean;
}

const handledTagClicks = new WeakSet<Event>();
const boundTagRoots = new WeakMap<EventTarget, { count: number; controller: AbortController }>();

function isDisabled(el: HTMLElement): boolean {
  if (el instanceof HTMLButtonElement && el.disabled) {
    return true;
  }
  return el.getAttribute("aria-disabled") === "true";
}

function getTagLabel(tag: HTMLElement): string {
  const removeBtn = tag.querySelector<HTMLElement>(".ae-tag__remove");
  const removeAria = removeBtn?.getAttribute("aria-label")?.trim();
  if (removeAria) {
    return removeAria.replace(/^remove\s+/i, "").trim();
  }
  return tag.textContent?.trim() ?? "Tag";
}

function moveFocusAfterRemoval(tag: HTMLElement): void {
  const parent = tag.parentElement;
  if (!parent) {
    return;
  }
  const siblings = Array.from(parent.querySelectorAll<HTMLElement>(".ae-tag:not([hidden])"));
  const index = siblings.indexOf(tag);
  const candidates = [siblings[index + 1], siblings[index - 1]].filter((el): el is HTMLElement =>
    Boolean(el && el !== tag),
  );
  for (const candidate of candidates) {
    const focusTarget =
      candidate.querySelector<HTMLElement>(".ae-tag__remove:not(:disabled)") ??
      (candidate.matches("button:not(:disabled), a[href]") ? candidate : null);
    if (focusTarget) {
      focusTarget.focus();
      return;
    }
  }
}

function removeTagElement(tag: HTMLElement, destroyOnRemove: boolean): boolean {
  const event = new CustomEvent("ae:remove", {
    bubbles: true,
    cancelable: true,
    detail: { tag },
  });
  if (!tag.dispatchEvent(event)) {
    return false;
  }

  const label = getTagLabel(tag);
  const hadFocus = tag.contains(document.activeElement);
  if (hadFocus) {
    moveFocusAfterRemoval(tag);
  }
  if (destroyOnRemove) {
    tag.remove();
  } else {
    tag.hidden = true;
  }
  announce(`Removed ${label}`, "polite");
  return true;
}

export function createTag(el: HTMLElement, options: AeTagOptions = {}): AeTagHandle {
  let current: AeTagOptions = { ...options };
  const controller = new AbortController();

  if (current.selectable || current.selected !== undefined) {
    el.setAttribute("aria-pressed", String(Boolean(current.selected)));
  }

  const setSelected = (selected: boolean): void => {
    el.setAttribute("aria-pressed", String(selected));
    el.dispatchEvent(new CustomEvent("ae:change", { bubbles: true, detail: { selected } }));
    current.onChange?.(selected);
  };

  const remove = (): boolean => {
    const removed = removeTagElement(el, Boolean(current.destroyOnRemove));
    if (removed) {
      current.onRemove?.(el);
    }
    return removed;
  };

  el.addEventListener(
    "click",
    (event) => {
      if (handledTagClicks.has(event) || isDisabled(el)) {
        return;
      }
      const rawTarget = event.target;
      if (!(rawTarget instanceof Element)) {
        return;
      }
      const removeTrigger = rawTarget.closest<HTMLElement>(".ae-tag__remove");
      if (removeTrigger && el.contains(removeTrigger)) {
        if (isDisabled(removeTrigger)) {
          return;
        }
        handledTagClicks.add(event);
        remove();
        return;
      }

      if (current.selectable || el.hasAttribute("aria-pressed")) {
        handledTagClicks.add(event);
        setSelected(el.getAttribute("aria-pressed") !== "true");
      }
    },
    { signal: controller.signal },
  );

  return {
    setSelected,
    remove,
    update(nextOptions?: Partial<AeTagOptions>) {
      if (!nextOptions) {
        return;
      }
      current = { ...current, ...nextOptions };
      if (nextOptions.selected !== undefined) {
        el.setAttribute("aria-pressed", String(nextOptions.selected));
      }
    },
    destroy() {
      controller.abort();
    },
  };
}

export function initTags(root: ParentNode, _context: AeInitContext): () => void {
  for (const el of queryAllMatching<HTMLElement>(
    root,
    "[data-ae-tag-remove], [data-ae-tag-toggle], [data-ae-dismiss]",
  )) {
    markInitialized(el, "tag");
  }

  const target: EventTarget = root;
  const existing = boundTagRoots.get(target);
  if (existing) {
    existing.count += 1;
    return () => {
      existing.count -= 1;
      if (existing.count <= 0) {
        existing.controller.abort();
        boundTagRoots.delete(target);
      }
    };
  }

  const controller = new AbortController();
  const entry = { count: 1, controller };
  boundTagRoots.set(target, entry);

  target.addEventListener(
    "click",
    (event) => {
      if (handledTagClicks.has(event)) {
        return;
      }
      const rawTarget = event.target;
      if (!(rawTarget instanceof Element)) {
        return;
      }

      const removeBtn = rawTarget.closest<HTMLElement>("[data-ae-tag-remove]");
      if (removeBtn && !isDisabled(removeBtn)) {
        const tag = removeBtn.closest<HTMLElement>(".ae-tag");
        if (tag) {
          handledTagClicks.add(event);
          removeTagElement(tag, removeBtn.dataset.aeTagRemove === "destroy");
        }
        return;
      }

      const dismissBtn = rawTarget.closest<HTMLElement>("[data-ae-dismiss]");
      if (dismissBtn && !isDisabled(dismissBtn)) {
        const selector = dismissBtn.dataset.aeDismiss;
        const container = selector ? dismissBtn.closest<HTMLElement>(selector) : null;
        if (container) {
          handledTagClicks.add(event);
          if (container.classList.contains("ae-tag")) {
            removeTagElement(container, false);
          } else {
            container.hidden = true;
          }
        }
        return;
      }

      const toggleTag = rawTarget.closest<HTMLElement>("[data-ae-tag-toggle]");
      if (toggleTag && !isDisabled(toggleTag)) {
        handledTagClicks.add(event);
        const next = toggleTag.getAttribute("aria-pressed") !== "true";
        toggleTag.setAttribute("aria-pressed", String(next));
        toggleTag.dispatchEvent(
          new CustomEvent("ae:change", { bubbles: true, detail: { selected: next } }),
        );
      }
    },
    { signal: controller.signal },
  );

  return () => {
    entry.count -= 1;
    if (entry.count <= 0) {
      controller.abort();
      boundTagRoots.delete(target);
    }
  };
}
