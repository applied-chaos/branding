import type { AeHandle } from "@applied-entropy/core";
import { markInitialized, queryAllMatching, type AeInitContext } from "./lifecycle.js";

export interface AeDisclosureToggleOptions {
  target?: HTMLElement | null;
  onChange?: (open: boolean) => void;
}

export interface AeDisclosureToggleHandle extends AeHandle<AeDisclosureToggleOptions> {
  isOpen: () => boolean;
  setOpen: (open: boolean) => void;
  toggle: () => void;
}

const handledToggleEvents = new WeakSet<Event>();
const boundToggleRoots = new WeakMap<EventTarget, { count: number; controller: AbortController }>();
const boundEscapeDocs = new WeakMap<Document, { count: number; controller: AbortController }>();

function resolveTarget(button: HTMLElement, explicit?: HTMLElement | null): HTMLElement | null {
  if (explicit) {
    return explicit;
  }
  const targetId = button.dataset.aeToggle || button.getAttribute("aria-controls");
  if (!targetId) {
    return null;
  }
  return document.getElementById(targetId);
}

function applyDisclosureState(
  button: HTMLElement,
  target: HTMLElement | null,
  open: boolean,
): void {
  button.setAttribute("aria-expanded", String(open));
  target?.toggleAttribute("data-open", open);
  button.dispatchEvent(new CustomEvent("ae:toggle", { bubbles: true, detail: { open } }));
}

export function createDisclosureToggle(
  button: HTMLElement,
  options: AeDisclosureToggleOptions = {},
): AeDisclosureToggleHandle {
  let current: AeDisclosureToggleOptions = { ...options };
  const controller = new AbortController();

  const isOpen = (): boolean => button.getAttribute("aria-expanded") === "true";

  const setOpen = (open: boolean): void => {
    applyDisclosureState(button, resolveTarget(button, current.target), open);
    current.onChange?.(open);
  };

  button.addEventListener(
    "click",
    (event) => {
      if (handledToggleEvents.has(event)) {
        return;
      }
      handledToggleEvents.add(event);
      setOpen(!isOpen());
    },
    { signal: controller.signal },
  );

  document.addEventListener(
    "keydown",
    (event) => {
      if (event.key !== "Escape" || !isOpen() || handledToggleEvents.has(event)) {
        return;
      }
      handledToggleEvents.add(event);
      setOpen(false);
      button.focus();
    },
    { signal: controller.signal },
  );

  return {
    isOpen,
    setOpen,
    toggle: () => setOpen(!isOpen()),
    update(nextOptions?: Partial<AeDisclosureToggleOptions>) {
      if (nextOptions) {
        current = { ...current, ...nextOptions };
      }
    },
    destroy() {
      controller.abort();
    },
  };
}

export function initToggles(root: ParentNode, _context: AeInitContext): () => void {
  for (const el of queryAllMatching<HTMLElement>(root, "[data-ae-toggle]")) {
    markInitialized(el, "toggle");
  }

  const target: EventTarget = root;
  let rootEntry = boundToggleRoots.get(target);
  if (rootEntry) {
    rootEntry.count += 1;
  } else {
    const controller = new AbortController();
    rootEntry = { count: 1, controller };
    boundToggleRoots.set(target, rootEntry);

    target.addEventListener(
      "click",
      (event) => {
        if (handledToggleEvents.has(event)) {
          return;
        }
        const rawTarget = event.target;
        if (!(rawTarget instanceof Element)) {
          return;
        }
        const button = rawTarget.closest<HTMLElement>("[data-ae-toggle]");
        if (!button) {
          return;
        }
        handledToggleEvents.add(event);
        const nextOpen = button.getAttribute("aria-expanded") !== "true";
        applyDisclosureState(button, resolveTarget(button), nextOpen);
      },
      { signal: controller.signal },
    );
  }

  const doc = root instanceof Document ? root : (root.ownerDocument ?? document);
  let docEntry = boundEscapeDocs.get(doc);
  if (docEntry) {
    docEntry.count += 1;
  } else {
    const controller = new AbortController();
    docEntry = { count: 1, controller };
    boundEscapeDocs.set(doc, docEntry);

    doc.addEventListener(
      "keydown",
      (event) => {
        if (event.key !== "Escape" || handledToggleEvents.has(event)) {
          return;
        }
        const openButtons = Array.from(
          doc.querySelectorAll<HTMLElement>('[data-ae-toggle][aria-expanded="true"]'),
        );
        if (openButtons.length === 0) {
          return;
        }
        handledToggleEvents.add(event);
        for (const button of openButtons) {
          applyDisclosureState(button, resolveTarget(button), false);
          button.focus();
        }
      },
      { signal: controller.signal },
    );
  }

  return () => {
    rootEntry.count -= 1;
    if (rootEntry.count <= 0) {
      rootEntry.controller.abort();
      boundToggleRoots.delete(target);
    }
    docEntry.count -= 1;
    if (docEntry.count <= 0) {
      docEntry.controller.abort();
      boundEscapeDocs.delete(doc);
    }
  };
}
