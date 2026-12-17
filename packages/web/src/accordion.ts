import { getNextRovingIndex, isRovingKey, type AeHandle } from "@applied-entropy/core";
import { markInitialized, queryAllMatching, type AeInitContext } from "./lifecycle.js";

export interface AeAccordionToggleDetail {
  item: HTMLDetailsElement;
  index: number;
  open: boolean;
}

export interface AeAccordionOptions {
  exclusive?: boolean;
  name?: string;
  onToggle?: (detail: AeAccordionToggleDetail) => void;
}

export interface AeAccordionHandle extends AeHandle<AeAccordionOptions> {
  open: (index: number) => void;
  close: (index: number) => void;
  toggle: (index: number) => void;
  openAll: () => void;
  closeAll: () => void;
}

const handledAccordionKeys = new WeakSet<Event>();
const boundAccordionRoots = new WeakMap<
  EventTarget,
  { count: number; controller: AbortController }
>();

function getDetailsItems(accordion: HTMLElement): HTMLDetailsElement[] {
  return Array.from(accordion.children).filter(
    (child): child is HTMLDetailsElement => child instanceof HTMLDetailsElement,
  );
}

function getSummaries(accordion: HTMLElement): HTMLElement[] {
  return getDetailsItems(accordion)
    .map((item) => item.querySelector<HTMLElement>(":scope > summary"))
    .filter((summary): summary is HTMLElement => summary !== null);
}

function handleAccordionKeydown(accordion: HTMLElement, event: KeyboardEvent): void {
  if (handledAccordionKeys.has(event) || !isRovingKey(event.key, "vertical")) {
    return;
  }
  const rawTarget = event.target;
  if (!(rawTarget instanceof HTMLElement)) {
    return;
  }
  const summary = rawTarget.closest<HTMLElement>("summary");
  if (!summary) {
    return;
  }
  const summaries = getSummaries(accordion);
  const currentIndex = summaries.indexOf(summary);
  if (currentIndex === -1) {
    return;
  }
  const nextIndex = getNextRovingIndex(currentIndex, summaries.length, event.key, {
    orientation: "vertical",
    loop: true,
  });
  if (nextIndex === null) {
    return;
  }
  handledAccordionKeys.add(event);
  event.preventDefault();
  summaries[nextIndex]?.focus();
}

function syncGroupName(accordion: HTMLElement, options: AeAccordionOptions): void {
  if (!options.exclusive && !options.name) {
    return;
  }
  const items = getDetailsItems(accordion);
  const groupName = options.name ?? (accordion.id ? `${accordion.id}-group` : undefined);
  if (!groupName) {
    return;
  }
  for (const item of items) {
    if (options.exclusive || options.name) {
      item.setAttribute("name", groupName);
    }
  }
}

export function createAccordion(
  el: HTMLElement,
  options: AeAccordionOptions = {},
): AeAccordionHandle {
  let current: AeAccordionOptions = { ...options };
  const controller = new AbortController();

  syncGroupName(el, current);

  const wireItemToggle = (item: HTMLDetailsElement): void => {
    item.addEventListener(
      "toggle",
      () => {
        const items = getDetailsItems(el);
        const index = items.indexOf(item);
        const detail: AeAccordionToggleDetail = { item, index, open: item.open };
        if (current.exclusive && item.open) {
          for (const sibling of items) {
            if (sibling !== item && sibling.open) {
              sibling.open = false;
            }
          }
        }
        el.dispatchEvent(new CustomEvent("ae:toggle", { bubbles: true, detail }));
        current.onToggle?.(detail);
      },
      { signal: controller.signal },
    );
  };

  for (const item of getDetailsItems(el)) {
    wireItemToggle(item);
  }

  el.addEventListener(
    "keydown",
    (event) => {
      handleAccordionKeydown(el, event);
    },
    { signal: controller.signal },
  );

  const open = (index: number): void => {
    const items = getDetailsItems(el);
    const target = items[index];
    if (target) {
      target.open = true;
    }
  };

  const close = (index: number): void => {
    const items = getDetailsItems(el);
    const target = items[index];
    if (target) {
      target.open = false;
    }
  };

  const toggle = (index: number): void => {
    const items = getDetailsItems(el);
    const target = items[index];
    if (target) {
      target.open = !target.open;
    }
  };

  const openAll = (): void => {
    for (const item of getDetailsItems(el)) {
      item.open = true;
    }
  };

  const closeAll = (): void => {
    for (const item of getDetailsItems(el)) {
      item.open = false;
    }
  };

  return {
    open,
    close,
    toggle,
    openAll,
    closeAll,
    update(nextOptions?: Partial<AeAccordionOptions>) {
      if (nextOptions) {
        current = { ...current, ...nextOptions };
        syncGroupName(el, current);
      }
    },
    destroy() {
      controller.abort();
    },
  };
}

export function initAccordions(root: ParentNode, _context: AeInitContext): () => void {
  const accordions = queryAllMatching<HTMLElement>(root, "[data-ae-accordion], .ae-accordion");
  for (const acc of accordions) {
    markInitialized(acc, "accordion");
  }

  const target: EventTarget = root;
  const existing = boundAccordionRoots.get(target);
  if (existing) {
    existing.count += 1;
    return () => {
      existing.count -= 1;
      if (existing.count <= 0) {
        existing.controller.abort();
        boundAccordionRoots.delete(target);
      }
    };
  }

  const controller = new AbortController();
  const entry = { count: 1, controller };
  boundAccordionRoots.set(target, entry);

  target.addEventListener(
    "keydown",
    (event) => {
      if (!(event instanceof KeyboardEvent) || !(event.target instanceof Element)) {
        return;
      }
      const accordion = event.target.closest<HTMLElement>("[data-ae-accordion], .ae-accordion");
      if (!accordion) {
        return;
      }
      handleAccordionKeydown(accordion, event);
    },
    { signal: controller.signal },
  );

  return () => {
    entry.count -= 1;
    if (entry.count <= 0) {
      controller.abort();
      boundAccordionRoots.delete(target);
    }
  };
}
