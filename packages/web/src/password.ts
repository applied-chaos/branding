import type { AeHandle } from "@applied-entropy/core";
import { markInitialized, queryAllMatching, type AeInitContext } from "./lifecycle.js";

export interface AePasswordRevealOptions {
  input?: HTMLInputElement;
  showLabel?: string;
  hideLabel?: string;
  onToggle?: (visible: boolean) => void;
}

export interface AePasswordRevealHandle extends AeHandle<AePasswordRevealOptions> {
  toggle: (force?: boolean) => boolean;
  isVisible: () => boolean;
}

const PASSWORD_SELECTOR = "[data-ae-password-toggle], [data-ae-reveal]";
const handledPasswordClicks = new WeakSet<Event>();
const boundPasswordRoots = new WeakMap<
  EventTarget,
  { count: number; controller: AbortController }
>();

function resolveTargetInput(
  button: HTMLElement,
  explicit?: HTMLInputElement,
): HTMLInputElement | null {
  if (explicit) {
    return explicit;
  }
  const targetId = button.dataset.aePasswordToggle || button.dataset.aeReveal;
  if (targetId) {
    const doc = button.ownerDocument ?? document;
    const found = doc.getElementById(targetId);
    if (found instanceof HTMLInputElement) {
      return found;
    }
  }
  const group = button.closest(".ae-password, .ae-input-group");
  return group?.querySelector<HTMLInputElement>("input") ?? null;
}

function applyPasswordState(
  button: HTMLElement,
  input: HTMLInputElement,
  visible: boolean,
  showLabel: string,
  hideLabel: string,
): void {
  input.type = visible ? "text" : "password";
  button.setAttribute("aria-pressed", String(visible));
  button.setAttribute("aria-label", visible ? hideLabel : showLabel);
}

export function createPasswordReveal(
  button: HTMLElement,
  options: AePasswordRevealOptions = {},
): AePasswordRevealHandle {
  let current: AePasswordRevealOptions = { ...options };
  const controller = new AbortController();

  const getShowLabel = () => current.showLabel ?? button.dataset.showLabel ?? "Show password";
  const getHideLabel = () => current.hideLabel ?? button.dataset.hideLabel ?? "Hide password";

  const isVisible = (): boolean => {
    const input = resolveTargetInput(button, current.input);
    return input ? input.type !== "password" : button.getAttribute("aria-pressed") === "true";
  };

  const toggle = (force?: boolean): boolean => {
    const input = resolveTargetInput(button, current.input);
    if (!input) {
      return false;
    }
    const next = force ?? input.type === "password";
    applyPasswordState(button, input, next, getShowLabel(), getHideLabel());
    button.dispatchEvent(
      new CustomEvent("ae:password-toggle", { bubbles: true, detail: { visible: next } }),
    );
    current.onToggle?.(next);
    return next;
  };

  button.addEventListener(
    "click",
    (event) => {
      if (handledPasswordClicks.has(event)) {
        return;
      }
      handledPasswordClicks.add(event);
      toggle();
    },
    { signal: controller.signal },
  );

  return {
    toggle,
    isVisible,
    update(nextOptions?: Partial<AePasswordRevealOptions>) {
      if (nextOptions) {
        current = { ...current, ...nextOptions };
      }
    },
    destroy() {
      controller.abort();
    },
  };
}

export function initPasswordReveals(root: ParentNode, _context: AeInitContext): () => void {
  for (const btn of queryAllMatching<HTMLElement>(root, PASSWORD_SELECTOR)) {
    markInitialized(btn, "password-reveal");
  }

  const target: EventTarget = root;
  const existing = boundPasswordRoots.get(target);
  if (existing) {
    existing.count += 1;
    return () => {
      existing.count -= 1;
      if (existing.count <= 0) {
        existing.controller.abort();
        boundPasswordRoots.delete(target);
      }
    };
  }

  const controller = new AbortController();
  const entry = { count: 1, controller };
  boundPasswordRoots.set(target, entry);

  target.addEventListener(
    "click",
    (event) => {
      if (handledPasswordClicks.has(event)) {
        return;
      }
      const rawTarget = event.target;
      if (!(rawTarget instanceof Element)) {
        return;
      }
      const button = rawTarget.closest<HTMLElement>(PASSWORD_SELECTOR);
      if (!button) {
        return;
      }
      const input = resolveTargetInput(button);
      if (!input) {
        return;
      }
      handledPasswordClicks.add(event);
      const next = input.type === "password";
      applyPasswordState(
        button,
        input,
        next,
        button.dataset.showLabel ?? "Show password",
        button.dataset.hideLabel ?? "Hide password",
      );
      button.dispatchEvent(
        new CustomEvent("ae:password-toggle", { bubbles: true, detail: { visible: next } }),
      );
    },
    { signal: controller.signal },
  );

  return () => {
    entry.count -= 1;
    if (entry.count <= 0) {
      controller.abort();
      boundPasswordRoots.delete(target);
    }
  };
}
