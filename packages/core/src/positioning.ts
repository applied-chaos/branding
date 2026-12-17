import { clamp } from "./math.js";
import type { AeHandle } from "./types.js";

export type AePlacement = "bottom-start" | "bottom-end" | "top-start" | "top-end";

export type AeTooltipPlacement = "top" | "bottom" | "start" | "end";

export interface AeTooltipPositionOptions {
  placement?: AeTooltipPlacement;
  offset?: number;
  margin?: number;
}

export interface AeTooltipPositionResult {
  top: number;
  left: number;
  placement: AeTooltipPlacement;
}

export interface AeAttachTooltipOptions extends AeTooltipPositionOptions {
  /** Force the JS positioning fallback even when native CSS Anchor Positioning is supported. */
  forceFallback?: boolean;
}

export interface AeTooltipAnchorHandle extends AeHandle<AeTooltipPositionOptions> {
  readonly mode: "native" | "fallback";
}

export interface AeAnchorRect {
  top: number;
  left: number;
  right: number;
  bottom: number;
  width: number;
  height: number;
}

export interface AeFloatingSize {
  width: number;
  height: number;
}

export interface AeViewportSize {
  width: number;
  height: number;
}

export interface AeAnchorPositionOptions {
  placement?: AePlacement;
  offset?: number;
  margin?: number;
}

export interface AeAnchorPositionResult {
  top: number;
  left: number;
  placement: AePlacement;
}

export interface AeAttachAnchorOptions extends AeAnchorPositionOptions {
  /** Force the JS positioning fallback even when native CSS Anchor Positioning is supported. */
  forceFallback?: boolean;
}

export interface AeAnchorHandle extends AeHandle<AeAnchorPositionOptions> {
  readonly mode: "native" | "fallback";
}

let anchorCounter = 0;

export function supportsAnchorPositioning(): boolean {
  return (
    typeof CSS !== "undefined" &&
    typeof CSS.supports === "function" &&
    CSS.supports("anchor-name: --a")
  );
}

export function computeAnchorPosition(
  anchor: AeAnchorRect,
  floating: AeFloatingSize,
  viewport: AeViewportSize,
  options: AeAnchorPositionOptions = {},
): AeAnchorPositionResult {
  const requested = options.placement ?? "bottom-start";
  const offset = options.offset ?? 6;
  const margin = options.margin ?? 8;
  const [side, align] = requested.split("-") as ["top" | "bottom", "start" | "end"];

  const maxLeft = Math.max(margin, viewport.width - floating.width - margin);
  const rawLeft = align === "end" ? anchor.right - floating.width : anchor.left;
  const left = clamp(rawLeft, margin, maxLeft);

  const belowTop = anchor.bottom + offset;
  const aboveTop = anchor.top - floating.height - offset;

  let resolvedSide = side;
  let top = side === "bottom" ? belowTop : aboveTop;

  if (
    side === "bottom" &&
    belowTop + floating.height > viewport.height - margin &&
    aboveTop >= margin
  ) {
    resolvedSide = "top";
    top = aboveTop;
  } else if (
    side === "top" &&
    aboveTop < margin &&
    belowTop + floating.height <= viewport.height - margin
  ) {
    resolvedSide = "bottom";
    top = belowTop;
  }

  const maxTop = Math.max(margin, viewport.height - floating.height - margin);
  top = clamp(top, margin, maxTop);

  return {
    top,
    left,
    placement: `${resolvedSide}-${align}`,
  };
}

export function attachAnchorPositioning(
  anchor: HTMLElement,
  floating: HTMLElement,
  options: AeAttachAnchorOptions = {},
): AeAnchorHandle {
  const useNative = supportsAnchorPositioning() && !options.forceFallback;

  if (useNative) {
    const existing = anchor.style.getPropertyValue("anchor-name").trim();
    const anchorName = existing || `--ae-anchor-${++anchorCounter}`;
    const ownsAnchorName = !existing;
    if (ownsAnchorName) {
      anchor.style.setProperty("anchor-name", anchorName);
    }
    floating.style.setProperty("position-anchor", anchorName);

    return {
      mode: "native",
      update() {
        floating.style.setProperty("position-anchor", anchorName);
      },
      destroy() {
        if (floating.style.getPropertyValue("position-anchor").trim() === anchorName) {
          floating.style.removeProperty("position-anchor");
        }
        if (ownsAnchorName && anchor.style.getPropertyValue("anchor-name").trim() === anchorName) {
          anchor.style.removeProperty("anchor-name");
        }
      },
    };
  }

  let currentOptions: AeAnchorPositionOptions = {
    placement: options.placement,
    offset: options.offset,
    margin: options.margin,
  };

  const apply = (): void => {
    const anchorRect = anchor.getBoundingClientRect();
    const floatingRect = floating.getBoundingClientRect();
    // Use offsetWidth/offsetHeight so @starting-style scale transforms do not skew clamping.
    const width = floating.offsetWidth || floatingRect.width;
    const height = floating.offsetHeight || floatingRect.height;
    if (width === 0 && height === 0) {
      return;
    }

    const { top, left } = computeAnchorPosition(
      anchorRect,
      { width, height },
      { width: window.innerWidth, height: window.innerHeight },
      currentOptions,
    );

    floating.style.position = "fixed";
    floating.style.margin = "0";
    floating.style.inset = "auto";
    // Disable CSS Anchor Positioning rules (including implicit popovertarget anchors) in fallback mode.
    floating.style.setProperty("position-area", "none");
    floating.style.setProperty("position-try-fallbacks", "none");
    floating.style.top = `${top}px`;
    floating.style.left = `${left}px`;
  };

  const onToggle = (event: Event): void => {
    if ("newState" in event && (event as ToggleEvent).newState === "open") {
      apply();
    }
  };

  const onViewportChange = (): void => {
    if (floating.matches(":popover-open") || !floating.hasAttribute("popover")) {
      apply();
    }
  };

  floating.addEventListener("toggle", onToggle);
  window.addEventListener("resize", onViewportChange, { passive: true });
  window.addEventListener("scroll", onViewportChange, { capture: true, passive: true });
  apply();

  return {
    mode: "fallback",
    update(nextOptions?: Partial<AeAnchorPositionOptions>) {
      if (nextOptions) {
        currentOptions = { ...currentOptions, ...nextOptions };
      }
      apply();
    },
    destroy() {
      floating.removeEventListener("toggle", onToggle);
      window.removeEventListener("resize", onViewportChange);
      window.removeEventListener("scroll", onViewportChange, true);
      floating.style.removeProperty("position");
      floating.style.removeProperty("margin");
      floating.style.removeProperty("inset");
      floating.style.removeProperty("position-area");
      floating.style.removeProperty("position-try-fallbacks");
      floating.style.removeProperty("top");
      floating.style.removeProperty("left");
    },
  };
}

export function computeTooltipPosition(
  anchor: AeAnchorRect,
  floating: AeFloatingSize,
  viewport: AeViewportSize,
  options: AeTooltipPositionOptions = {},
): AeTooltipPositionResult {
  const requested = options.placement ?? "top";
  const offset = options.offset ?? 8;
  const margin = options.margin ?? 8;
  const maxLeft = Math.max(margin, viewport.width - floating.width - margin);
  const maxTop = Math.max(margin, viewport.height - floating.height - margin);

  if (requested === "top" || requested === "bottom") {
    const centeredLeft = anchor.left + (anchor.width - floating.width) / 2;
    const left = clamp(centeredLeft, margin, maxLeft);
    const aboveTop = anchor.top - floating.height - offset;
    const belowTop = anchor.bottom + offset;

    let resolved: AeTooltipPlacement = requested;
    let top = requested === "top" ? aboveTop : belowTop;

    if (
      requested === "top" &&
      aboveTop < margin &&
      belowTop + floating.height <= viewport.height - margin
    ) {
      resolved = "bottom";
      top = belowTop;
    } else if (
      requested === "bottom" &&
      belowTop + floating.height > viewport.height - margin &&
      aboveTop >= margin
    ) {
      resolved = "top";
      top = aboveTop;
    }

    return { top: clamp(top, margin, maxTop), left, placement: resolved };
  }

  const centeredTop = anchor.top + (anchor.height - floating.height) / 2;
  const top = clamp(centeredTop, margin, maxTop);
  const startLeft = anchor.left - floating.width - offset;
  const endLeft = anchor.right + offset;

  let resolved: AeTooltipPlacement = requested;
  let left = requested === "start" ? startLeft : endLeft;

  if (
    requested === "start" &&
    startLeft < margin &&
    endLeft + floating.width <= viewport.width - margin
  ) {
    resolved = "end";
    left = endLeft;
  } else if (
    requested === "end" &&
    endLeft + floating.width > viewport.width - margin &&
    startLeft >= margin
  ) {
    resolved = "start";
    left = startLeft;
  }

  return { top, left: clamp(left, margin, maxLeft), placement: resolved };
}

export function attachTooltipPositioning(
  anchor: HTMLElement,
  tooltip: HTMLElement,
  options: AeAttachTooltipOptions = {},
): AeTooltipAnchorHandle {
  const supportsScopedAnchor =
    supportsAnchorPositioning() &&
    typeof CSS !== "undefined" &&
    typeof CSS.supports === "function" &&
    CSS.supports("anchor-scope: --a");

  if (supportsScopedAnchor && !options.forceFallback) {
    return {
      mode: "native",
      update() {
        // Native anchor-scope handles placement directly in CSS.
      },
      destroy() {
        // Nothing to clear in native mode.
      },
    };
  }

  let currentOptions: AeTooltipPositionOptions = {
    placement: options.placement,
    offset: options.offset,
    margin: options.margin,
  };

  const apply = (): void => {
    const anchorRect = anchor.getBoundingClientRect();
    const tooltipRect = tooltip.getBoundingClientRect();
    const width = tooltip.offsetWidth || tooltipRect.width;
    const height = tooltip.offsetHeight || tooltipRect.height;
    if (width === 0 && height === 0) {
      return;
    }
    const { top, left } = computeTooltipPosition(
      anchorRect,
      { width, height },
      { width: window.innerWidth, height: window.innerHeight },
      currentOptions,
    );
    tooltip.style.position = "fixed";
    tooltip.style.inset = "auto";
    tooltip.style.margin = "0";
    tooltip.style.translate = "none";
    tooltip.style.setProperty("position-anchor", "none");
    tooltip.style.setProperty("position-area", "none");
    tooltip.style.setProperty("position-try-fallbacks", "none");
    tooltip.style.top = `${top}px`;
    tooltip.style.left = `${left}px`;
  };

  const onViewportChange = (): void => {
    apply();
  };

  window.addEventListener("resize", onViewportChange, { passive: true });
  window.addEventListener("scroll", onViewportChange, { capture: true, passive: true });
  apply();

  return {
    mode: "fallback",
    update(nextOptions?: Partial<AeTooltipPositionOptions>) {
      if (nextOptions) {
        currentOptions = { ...currentOptions, ...nextOptions };
      }
      apply();
    },
    destroy() {
      window.removeEventListener("resize", onViewportChange);
      window.removeEventListener("scroll", onViewportChange, true);
      tooltip.style.removeProperty("position");
      tooltip.style.removeProperty("inset");
      tooltip.style.removeProperty("margin");
      tooltip.style.removeProperty("translate");
      tooltip.style.removeProperty("position-anchor");
      tooltip.style.removeProperty("position-area");
      tooltip.style.removeProperty("position-try-fallbacks");
      tooltip.style.removeProperty("top");
      tooltip.style.removeProperty("left");
    },
  };
}
