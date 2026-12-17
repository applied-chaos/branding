import type { AeHandle } from "@applied-entropy/core";
import { markInitialized, queryAllMatching, type AeInitContext } from "./lifecycle.js";

export interface AeToggleButtonOptions {
  pressed?: boolean;
  onChange?: (pressed: boolean) => void;
}

export interface AeToggleButtonHandle extends AeHandle<AeToggleButtonOptions> {
  isPressed: () => boolean;
  setPressed: (pressed: boolean) => void;
}

export interface AePressGroupOptions {
  onChange?: (selected: HTMLElement) => void;
}

export interface AePressGroupHandle extends AeHandle<AePressGroupOptions> {
  select: (button: HTMLElement) => void;
}

const handledPressClicks = new WeakSet<Event>();
const boundPressRoots = new WeakMap<EventTarget, { count: number; controller: AbortController }>();

function isControlDisabled(el: HTMLElement): boolean {
  if (el instanceof HTMLButtonElement && el.disabled) {
    return true;
  }
  return el.getAttribute("aria-disabled") === "true" || el.getAttribute("aria-busy") === "true";
}

function setPressedAttr(el: HTMLElement, pressed: boolean, emitEvent = true): void {
  el.setAttribute("aria-pressed", String(pressed));
  if (emitEvent) {
    el.dispatchEvent(new CustomEvent("ae:change", { bubbles: true, detail: { pressed } }));
  }
}

export function createToggleButton(
  el: HTMLElement,
  options: AeToggleButtonOptions = {},
): AeToggleButtonHandle {
  let currentOptions: AeToggleButtonOptions = { ...options };
  if (currentOptions.pressed !== undefined) {
    el.setAttribute("aria-pressed", String(currentOptions.pressed));
  } else if (!el.hasAttribute("aria-pressed")) {
    el.setAttribute("aria-pressed", "false");
  }

  const controller = new AbortController();

  el.addEventListener(
    "click",
    (event) => {
      if (handledPressClicks.has(event) || isControlDisabled(el)) {
        return;
      }
      handledPressClicks.add(event);
      const next = el.getAttribute("aria-pressed") !== "true";
      setPressedAttr(el, next);
      currentOptions.onChange?.(next);
    },
    { signal: controller.signal },
  );

  return {
    isPressed: () => el.getAttribute("aria-pressed") === "true",
    setPressed: (pressed: boolean) => {
      setPressedAttr(el, pressed);
      currentOptions.onChange?.(pressed);
    },
    update(nextOptions?: Partial<AeToggleButtonOptions>) {
      if (!nextOptions) {
        return;
      }
      currentOptions = { ...currentOptions, ...nextOptions };
      if (nextOptions.pressed !== undefined) {
        el.setAttribute("aria-pressed", String(nextOptions.pressed));
      }
    },
    destroy() {
      controller.abort();
    },
  };
}

export function createPressGroup(
  container: HTMLElement,
  options: AePressGroupOptions = {},
): AePressGroupHandle {
  let currentOptions: AePressGroupOptions = { ...options };
  const controller = new AbortController();

  const getButtons = (): HTMLElement[] =>
    Array.from(container.querySelectorAll<HTMLElement>("button.ae-btn, [aria-pressed]"));

  const select = (target: HTMLElement): void => {
    if (isControlDisabled(target)) {
      return;
    }
    for (const btn of getButtons()) {
      const next = btn === target;
      const was = btn.getAttribute("aria-pressed") === "true";
      btn.setAttribute("aria-pressed", String(next));
      if (next !== was) {
        btn.dispatchEvent(
          new CustomEvent("ae:change", { bubbles: true, detail: { pressed: next } }),
        );
      }
    }
    currentOptions.onChange?.(target);
  };

  container.addEventListener(
    "click",
    (event) => {
      if (handledPressClicks.has(event)) {
        return;
      }
      const rawTarget = event.target;
      if (!(rawTarget instanceof Element)) {
        return;
      }
      const button = rawTarget.closest<HTMLElement>("button.ae-btn, [aria-pressed]");
      if (!button || !container.contains(button) || isControlDisabled(button)) {
        return;
      }
      handledPressClicks.add(event);
      select(button);
    },
    { signal: controller.signal },
  );

  return {
    select,
    update(nextOptions?: Partial<AePressGroupOptions>) {
      if (nextOptions) {
        currentOptions = { ...currentOptions, ...nextOptions };
      }
    },
    destroy() {
      controller.abort();
    },
  };
}

export function initPressButtons(root: ParentNode, _context: AeInitContext): () => void {
  for (const el of queryAllMatching<HTMLElement>(root, "[data-ae-press], [data-ae-press-group]")) {
    markInitialized(el, "press");
  }

  const target: EventTarget = root;
  const existing = boundPressRoots.get(target);
  if (existing) {
    existing.count += 1;
    return () => {
      existing.count -= 1;
      if (existing.count <= 0) {
        existing.controller.abort();
        boundPressRoots.delete(target);
      }
    };
  }

  const controller = new AbortController();
  const entry = { count: 1, controller };
  boundPressRoots.set(target, entry);

  target.addEventListener(
    "click",
    (event) => {
      if (handledPressClicks.has(event)) {
        return;
      }
      const rawTarget = event.target;
      if (!(rawTarget instanceof Element)) {
        return;
      }
      const button = rawTarget.closest<HTMLElement>("[data-ae-press]");
      if (!button || isControlDisabled(button)) {
        return;
      }
      handledPressClicks.add(event);

      const group = button.closest<HTMLElement>("[data-ae-press-group]");
      if (group) {
        for (const member of group.querySelectorAll<HTMLElement>("[data-ae-press]")) {
          const next = member === button;
          const was = member.getAttribute("aria-pressed") === "true";
          member.setAttribute("aria-pressed", String(next));
          if (next !== was) {
            member.dispatchEvent(
              new CustomEvent("ae:change", { bubbles: true, detail: { pressed: next } }),
            );
          }
        }
        return;
      }

      const next = button.getAttribute("aria-pressed") !== "true";
      setPressedAttr(button, next);
    },
    { signal: controller.signal },
  );

  return () => {
    entry.count -= 1;
    if (entry.count <= 0) {
      controller.abort();
      boundPressRoots.delete(target);
    }
  };
}
