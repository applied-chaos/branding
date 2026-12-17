import {
  AE_ALERT_TONES,
  AE_BANNER_TONES,
  getAlertRole,
  type AeAlertTone,
  type AeBannerTone,
  type AeHandle,
} from "@applied-entropy/core";
import { markInitialized, queryAllMatching, type AeInitContext } from "./lifecycle.js";
import { announce } from "./liveRegion.js";

export interface AeDismissOptions {
  destroyOnDismiss?: boolean;
  announcement?: string;
  onDismiss?: (target: HTMLElement) => void;
}

export interface AeDismissHandle extends AeHandle<AeDismissOptions> {
  dismiss: () => boolean;
  show: () => void;
  isDismissed: () => boolean;
}

export interface AeAlertOptions extends AeDismissOptions {
  tone?: AeAlertTone;
  assertive?: boolean;
}

export interface AeAlertHandle extends AeHandle<AeAlertOptions> {
  dismiss: () => boolean;
  show: () => void;
  isDismissed: () => boolean;
  setTone: (tone: AeAlertTone) => void;
}

export interface AeBannerOptions extends AeDismissOptions {
  tone?: AeBannerTone;
}

export interface AeBannerHandle extends AeHandle<AeBannerOptions> {
  dismiss: () => boolean;
  show: () => void;
  isDismissed: () => boolean;
  setTone: (tone: AeBannerTone) => void;
}

const handledDismissClicks = new WeakSet<Event>();
const boundDismissRoots = new WeakMap<
  EventTarget,
  { count: number; controller: AbortController }
>();

const FOCUSABLE_SELECTOR =
  'button:not(:disabled), a[href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])';

function isDisabled(el: HTMLElement): boolean {
  if (el instanceof HTMLButtonElement && el.disabled) {
    return true;
  }
  return el.getAttribute("aria-disabled") === "true";
}

function isHandledByTagWidget(container: HTMLElement): boolean {
  return container.classList.contains("ae-tag");
}

function findNextFocusTarget(container: HTMLElement): HTMLElement | null {
  const parent = container.parentElement;
  if (!parent) {
    return null;
  }

  let next = container.nextElementSibling;
  while (next) {
    if (next instanceof HTMLElement && !next.hidden) {
      const candidate = next.matches(FOCUSABLE_SELECTOR)
        ? next
        : next.querySelector<HTMLElement>(FOCUSABLE_SELECTOR);
      if (candidate) {
        return candidate;
      }
    }
    next = next.nextElementSibling;
  }

  let prev = container.previousElementSibling;
  while (prev) {
    if (prev instanceof HTMLElement && !prev.hidden) {
      const candidate = prev.matches(FOCUSABLE_SELECTOR)
        ? prev
        : prev.querySelector<HTMLElement>(FOCUSABLE_SELECTOR);
      if (candidate) {
        return candidate;
      }
    }
    prev = prev.previousElementSibling;
  }

  return null;
}

function dismissElement(
  target: HTMLElement,
  trigger: HTMLElement | null,
  options: { destroyOnDismiss?: boolean; announcement?: string },
): boolean {
  const event = new CustomEvent("ae:dismiss", {
    bubbles: true,
    cancelable: true,
    detail: { target, trigger },
  });
  if (!target.dispatchEvent(event)) {
    return false;
  }

  const hadFocus = target.contains(document.activeElement);
  const nextFocus = hadFocus ? findNextFocusTarget(target) : null;

  if (options.destroyOnDismiss) {
    target.remove();
  } else {
    target.hidden = true;
  }

  if (hadFocus) {
    if (nextFocus) {
      nextFocus.focus();
    } else if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
  }

  const announcement = options.announcement ?? "Dismissed";
  if (announcement) {
    announce(announcement, "polite");
  }
  return true;
}

export function createDismissible(
  el: HTMLElement,
  options: AeDismissOptions = {},
): AeDismissHandle {
  let current: AeDismissOptions = { ...options };
  const controller = new AbortController();

  const dismiss = (trigger: HTMLElement | null = null): boolean => {
    const ok = dismissElement(el, trigger, {
      destroyOnDismiss: current.destroyOnDismiss,
      announcement: current.announcement,
    });
    if (ok) {
      current.onDismiss?.(el);
    }
    return ok;
  };

  const show = (): void => {
    el.hidden = false;
  };

  const isDismissed = (): boolean => el.hidden || !el.isConnected;

  el.addEventListener(
    "click",
    (event) => {
      if (handledDismissClicks.has(event)) {
        return;
      }
      const rawTarget = event.target;
      if (!(rawTarget instanceof Element)) {
        return;
      }
      const trigger = rawTarget.closest<HTMLElement>(
        "[data-ae-dismiss], .ae-alert__close, .ae-banner__close",
      );
      if (!trigger || !el.contains(trigger) || isDisabled(trigger)) {
        return;
      }
      handledDismissClicks.add(event);
      dismiss(trigger);
    },
    { signal: controller.signal },
  );

  return {
    dismiss: () => dismiss(null),
    show,
    isDismissed,
    update(nextOptions?: Partial<AeDismissOptions>) {
      if (nextOptions) {
        current = { ...current, ...nextOptions };
      }
    },
    destroy() {
      controller.abort();
    },
  };
}

function applyAlertTone(el: HTMLElement, tone: AeAlertTone, assertive?: boolean): void {
  for (const t of AE_ALERT_TONES) {
    el.classList.toggle(`ae-alert--${t}`, t === tone);
  }
  el.setAttribute("role", getAlertRole(tone, assertive));
}

export function createAlert(el: HTMLElement, options: AeAlertOptions = {}): AeAlertHandle {
  let current: AeAlertOptions = { ...options };
  const base = createDismissible(el, options);

  if (current.tone) {
    applyAlertTone(el, current.tone, current.assertive);
  } else if (current.assertive !== undefined) {
    const detected = AE_ALERT_TONES.find((t) => el.classList.contains(`ae-alert--${t}`)) ?? "info";
    el.setAttribute("role", getAlertRole(detected, current.assertive));
  }

  const setTone = (tone: AeAlertTone): void => {
    current = { ...current, tone };
    applyAlertTone(el, tone, current.assertive);
  };

  return {
    dismiss: base.dismiss,
    show: base.show,
    isDismissed: base.isDismissed,
    setTone,
    update(nextOptions?: Partial<AeAlertOptions>) {
      if (!nextOptions) {
        return;
      }
      current = { ...current, ...nextOptions };
      base.update(nextOptions);
      if (nextOptions.tone) {
        applyAlertTone(el, nextOptions.tone, current.assertive);
      } else if (nextOptions.assertive !== undefined) {
        const detected =
          current.tone ??
          AE_ALERT_TONES.find((t) => el.classList.contains(`ae-alert--${t}`)) ??
          "info";
        el.setAttribute("role", getAlertRole(detected, current.assertive));
      }
    },
    destroy() {
      base.destroy();
    },
  };
}

function applyBannerTone(el: HTMLElement, tone: AeBannerTone): void {
  for (const t of AE_BANNER_TONES) {
    el.classList.toggle(`ae-banner--${t}`, t === tone);
  }
}

export function createBanner(el: HTMLElement, options: AeBannerOptions = {}): AeBannerHandle {
  let current: AeBannerOptions = { ...options };
  const base = createDismissible(el, options);

  if (current.tone) {
    applyBannerTone(el, current.tone);
  }

  const setTone = (tone: AeBannerTone): void => {
    current = { ...current, tone };
    applyBannerTone(el, tone);
  };

  return {
    dismiss: base.dismiss,
    show: base.show,
    isDismissed: base.isDismissed,
    setTone,
    update(nextOptions?: Partial<AeBannerOptions>) {
      if (!nextOptions) {
        return;
      }
      current = { ...current, ...nextOptions };
      base.update(nextOptions);
      if (nextOptions.tone) {
        applyBannerTone(el, nextOptions.tone);
      }
    },
    destroy() {
      base.destroy();
    },
  };
}

export function initDismiss(root: ParentNode, _context: AeInitContext): () => void {
  for (const el of queryAllMatching<HTMLElement>(root, "[data-ae-dismiss]")) {
    markInitialized(el, "dismiss");
  }

  const target: EventTarget = root;
  const existing = boundDismissRoots.get(target);
  if (existing) {
    existing.count += 1;
    return () => {
      existing.count -= 1;
      if (existing.count <= 0) {
        existing.controller.abort();
        boundDismissRoots.delete(target);
      }
    };
  }

  const controller = new AbortController();
  const entry = { count: 1, controller };
  boundDismissRoots.set(target, entry);

  target.addEventListener(
    "click",
    (event) => {
      if (handledDismissClicks.has(event)) {
        return;
      }
      const rawTarget = event.target;
      if (!(rawTarget instanceof Element)) {
        return;
      }
      const trigger = rawTarget.closest<HTMLElement>("[data-ae-dismiss]");
      if (!trigger || isDisabled(trigger)) {
        return;
      }
      const selector = trigger.dataset.aeDismiss?.trim() || ".ae-alert, .ae-banner";
      const container = trigger.closest<HTMLElement>(selector);
      if (!container || isHandledByTagWidget(container)) {
        return;
      }
      handledDismissClicks.add(event);
      dismissElement(container, trigger, {
        destroyOnDismiss: trigger.dataset.aeDismissMode === "destroy",
        announcement: trigger.dataset.aeDismissAnnouncement ?? "Dismissed",
      });
    },
    { signal: controller.signal },
  );

  return () => {
    entry.count -= 1;
    if (entry.count <= 0) {
      controller.abort();
      boundDismissRoots.delete(target);
    }
  };
}
