import {
  attachTooltipPositioning,
  type AeHandle,
  type AeTooltipAnchorHandle,
  type AeTooltipPlacement,
} from "@applied-entropy/core";
import { markInitialized, queryAllMatching, type AeInitContext } from "./lifecycle.js";

export interface AeTooltipOptions {
  content?: string;
  placement?: AeTooltipPlacement;
  offset?: number;
  margin?: number;
  forceFallback?: boolean;
}

export interface AeTooltipHandle extends AeHandle<AeTooltipOptions> {
  readonly mode: "native" | "fallback";
  show: () => void;
  hide: () => void;
  isVisible: () => boolean;
}

const VALID_PLACEMENTS = new Set<AeTooltipPlacement>(["top", "bottom", "start", "end"]);
let tooltipSeq = 0;

function parseTooltipPlacement(value?: string | null, tooltipEl?: HTMLElement): AeTooltipPlacement {
  if (value && VALID_PLACEMENTS.has(value as AeTooltipPlacement)) {
    return value as AeTooltipPlacement;
  }
  if (tooltipEl) {
    if (tooltipEl.classList.contains("ae-tooltip--bottom")) {
      return "bottom";
    }
    if (tooltipEl.classList.contains("ae-tooltip--start")) {
      return "start";
    }
    if (tooltipEl.classList.contains("ae-tooltip--end")) {
      return "end";
    }
  }
  return "top";
}

function applyTooltipPlacementClasses(tooltip: HTMLElement, placement: AeTooltipPlacement): void {
  tooltip.classList.toggle("ae-tooltip--bottom", placement === "bottom");
  tooltip.classList.toggle("ae-tooltip--start", placement === "start");
  tooltip.classList.toggle("ae-tooltip--end", placement === "end");
}

function addDescribedBy(el: HTMLElement, id: string): () => void {
  const existing = (el.getAttribute("aria-describedby") ?? "").split(/\s+/).filter(Boolean);
  if (existing.includes(id)) {
    return () => {};
  }
  el.setAttribute("aria-describedby", [...existing, id].join(" "));
  return () => {
    const current = (el.getAttribute("aria-describedby") ?? "")
      .split(/\s+/)
      .filter((token) => token && token !== id);
    if (current.length === 0) {
      el.removeAttribute("aria-describedby");
    } else {
      el.setAttribute("aria-describedby", current.join(" "));
    }
  };
}

const activeTooltips = new WeakMap<HTMLElement, AeTooltipHandle>();

export function createTooltip(
  trigger: HTMLElement,
  tooltipOrOptions: HTMLElement | AeTooltipOptions = {},
  maybeOptions: AeTooltipOptions = {},
): AeTooltipHandle {
  const existing = activeTooltips.get(trigger);
  if (existing) {
    const opts = tooltipOrOptions instanceof HTMLElement ? maybeOptions : tooltipOrOptions;
    existing.update(opts);
    return existing;
  }

  const providedEl = tooltipOrOptions instanceof HTMLElement ? tooltipOrOptions : null;
  let current: AeTooltipOptions =
    tooltipOrOptions instanceof HTMLElement ? { ...maybeOptions } : { ...tooltipOrOptions };

  const doc = trigger.ownerDocument ?? document;
  let tooltip: HTMLElement;
  let ownsTooltip = false;

  if (providedEl) {
    tooltip = providedEl;
  } else {
    tooltip = doc.createElement("span");
    tooltip.className = "ae-tooltip";
    tooltip.setAttribute("role", "tooltip");
    tooltip.setAttribute("data-ae-generated", "");
    tooltip.textContent = current.content ?? trigger.dataset.aeTooltip ?? "";
    // Manual popover: renders in the top layer, above open menus and dialogs
    if (typeof tooltip.showPopover === "function") {
      tooltip.setAttribute("popover", "manual");
    }
    doc.body.append(tooltip);
    ownsTooltip = true;
  }

  if (!tooltip.id) {
    tooltip.id = `ae-tooltip-${++tooltipSeq}`;
  }
  if (!tooltip.getAttribute("role")) {
    tooltip.setAttribute("role", "tooltip");
  }

  const restoreDescribedBy = addDescribedBy(trigger, tooltip.id);
  const host = trigger.closest<HTMLElement>(".ae-tooltip-host");
  const hasScopedAnchorHost = host !== null && host.contains(tooltip);

  let placement = parseTooltipPlacement(
    current.placement ?? trigger.dataset.aeTooltipPlacement,
    tooltip,
  );
  applyTooltipPlacementClasses(tooltip, placement);

  const shouldForceFallback = (): boolean => Boolean(current.forceFallback) || !hasScopedAnchorHost;

  let anchorHandle: AeTooltipAnchorHandle = attachTooltipPositioning(
    hasScopedAnchorHost ? host : trigger,
    tooltip,
    {
      placement,
      offset: current.offset,
      margin: current.margin,
      forceFallback: shouldForceFallback(),
    },
  );

  let open = false;
  let dismissed = false;
  const controller = new AbortController();

  const show = (): void => {
    if (dismissed) {
      return;
    }
    open = true;
    tooltip.setAttribute("data-open", "");
    tooltip.removeAttribute("data-ae-dismissed");
    host?.removeAttribute("data-ae-dismissed");
    if (tooltip.hasAttribute("popover") && !tooltip.matches(":popover-open")) {
      tooltip.showPopover();
    }
    anchorHandle.update({
      placement,
      offset: current.offset,
      margin: current.margin,
    });
  };

  const hide = (): void => {
    open = false;
    tooltip.removeAttribute("data-open");
    if (ownsTooltip && tooltip.matches(":popover-open")) {
      tooltip.hidePopover();
    }
  };

  const dismiss = (): void => {
    dismissed = true;
    hide();
    tooltip.setAttribute("data-ae-dismissed", "");
    host?.setAttribute("data-ae-dismissed", "");
  };

  const clearDismissedIfInactive = (): void => {
    requestAnimationFrame(() => {
      const target = hasScopedAnchorHost ? host : trigger;
      if (!target.matches(":hover, :focus-within") && !tooltip.matches(":hover")) {
        dismissed = false;
        tooltip.removeAttribute("data-ae-dismissed");
        host?.removeAttribute("data-ae-dismissed");
      }
    });
  };

  const onEnter = (): void => {
    show();
  };

  const onLeave = (): void => {
    if (tooltip.matches(":hover") || trigger.matches(":hover, :focus-within")) {
      return;
    }
    hide();
    clearDismissedIfInactive();
  };

  const onKeyDown = (event: KeyboardEvent): void => {
    if (event.key !== "Escape") {
      return;
    }
    if (
      open ||
      trigger.matches(":hover, :focus-within") ||
      (hasScopedAnchorHost && host.matches(":hover, :focus-within"))
    ) {
      dismiss();
    }
  };

  // A disabled button takes the pointer to show its tooltip, so its clicks are stopped here.
  const blockDisabledClick = (event: Event): void => {
    if (trigger.matches('.ae-btn[aria-disabled="true"]')) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  };

  trigger.addEventListener("click", blockDisabledClick, {
    capture: true,
    signal: controller.signal,
  });
  trigger.addEventListener("pointerenter", onEnter, { signal: controller.signal });
  trigger.addEventListener("focusin", onEnter, { signal: controller.signal });
  trigger.addEventListener("pointerleave", onLeave, { signal: controller.signal });
  trigger.addEventListener("focusout", onLeave, { signal: controller.signal });
  tooltip.addEventListener("pointerleave", onLeave, { signal: controller.signal });
  doc.addEventListener("keydown", onKeyDown, { signal: controller.signal });

  const handle: AeTooltipHandle = {
    get mode() {
      return anchorHandle.mode;
    },
    show,
    hide,
    isVisible: () => open && !dismissed,
    update(nextOptions?: Partial<AeTooltipOptions>) {
      if (!nextOptions) {
        anchorHandle.update();
        return;
      }
      const prevForce = shouldForceFallback();
      current = { ...current, ...nextOptions };
      if (nextOptions.content !== undefined && ownsTooltip) {
        tooltip.textContent = nextOptions.content;
      }
      placement = parseTooltipPlacement(
        current.placement ?? trigger.dataset.aeTooltipPlacement,
        tooltip,
      );
      applyTooltipPlacementClasses(tooltip, placement);
      if (shouldForceFallback() !== prevForce) {
        anchorHandle.destroy();
        anchorHandle = attachTooltipPositioning(hasScopedAnchorHost ? host : trigger, tooltip, {
          placement,
          offset: current.offset,
          margin: current.margin,
          forceFallback: shouldForceFallback(),
        });
      } else {
        anchorHandle.update({
          placement,
          offset: current.offset,
          margin: current.margin,
        });
      }
    },
    destroy() {
      controller.abort();
      anchorHandle.destroy();
      restoreDescribedBy();
      tooltip.removeAttribute("data-open");
      tooltip.removeAttribute("data-ae-dismissed");
      host?.removeAttribute("data-ae-dismissed");
      if (ownsTooltip && tooltip.matches(":popover-open")) {
        tooltip.hidePopover();
      }
      if (ownsTooltip) {
        tooltip.remove();
      }
      activeTooltips.delete(trigger);
    },
  };

  activeTooltips.set(trigger, handle);
  return handle;
}

const boundTooltipDocs = new WeakMap<Document, { count: number; controller: AbortController }>();

export function initTooltips(root: ParentNode, _context: AeInitContext): () => void {
  const handles: AeTooltipHandle[] = [];
  const doc = root instanceof Document ? root : (root.ownerDocument ?? document);

  for (const el of queryAllMatching<HTMLElement>(root, "[data-ae-tooltip]")) {
    if (!activeTooltips.has(el)) {
      markInitialized(el, "tooltip");
      handles.push(
        createTooltip(el, {
          content: el.dataset.aeTooltip,
          placement: parseTooltipPlacement(el.dataset.aeTooltipPlacement),
        }),
      );
    }
  }

  for (const host of queryAllMatching<HTMLElement>(root, ".ae-tooltip-host")) {
    const tip = host.querySelector<HTMLElement>(".ae-tooltip");
    if (!tip) {
      continue;
    }
    markInitialized(host, "tooltip");
    const placement = parseTooltipPlacement(undefined, tip);
    const anchor = attachTooltipPositioning(host, tip, { placement });
    const hostController = new AbortController();
    if (anchor.mode === "fallback") {
      const reposition = (): void => {
        anchor.update({ placement });
      };
      host.addEventListener("pointerenter", reposition, { signal: hostController.signal });
      host.addEventListener("focusin", reposition, { signal: hostController.signal });
    }
    handles.push({
      mode: anchor.mode,
      show: () => {},
      hide: () => {},
      isVisible: () =>
        host.matches(":hover, :focus-within") && !host.hasAttribute("data-ae-dismissed"),
      update: () => anchor.update({ placement }),
      destroy: () => {
        hostController.abort();
        anchor.destroy();
      },
    });
  }

  let docEntry = boundTooltipDocs.get(doc);
  if (docEntry) {
    docEntry.count += 1;
  } else {
    const controller = new AbortController();
    docEntry = { count: 1, controller };
    boundTooltipDocs.set(doc, docEntry);

    doc.addEventListener(
      "keydown",
      (event) => {
        if (event.key !== "Escape") {
          return;
        }
        for (const host of doc.querySelectorAll<HTMLElement>(
          ".ae-tooltip-host:hover, .ae-tooltip-host:focus-within",
        )) {
          host.setAttribute("data-ae-dismissed", "");
        }
      },
      { signal: controller.signal },
    );

    const onLeave = (event: Event): void => {
      const target = event.target;
      if (!(target instanceof Element)) {
        return;
      }
      const host = target.closest<HTMLElement>(".ae-tooltip-host[data-ae-dismissed]");
      if (!host) {
        return;
      }
      requestAnimationFrame(() => {
        if (!host.matches(":hover, :focus-within")) {
          host.removeAttribute("data-ae-dismissed");
        }
      });
    };

    doc.addEventListener("pointerout", onLeave, { signal: controller.signal });
    doc.addEventListener("focusout", onLeave, { signal: controller.signal });
  }

  return () => {
    while (handles.length > 0) {
      handles.pop()?.destroy();
    }
    const entry = boundTooltipDocs.get(doc);
    if (entry) {
      entry.count -= 1;
      if (entry.count <= 0) {
        entry.controller.abort();
        boundTooltipDocs.delete(doc);
      }
    }
  };
}
