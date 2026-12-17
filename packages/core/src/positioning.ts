import { clamp } from "./math.js";
import type { AeHandle } from "./types.js";

export type AePlacement = "bottom-start" | "bottom-end" | "top-start" | "top-end";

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
    if (floatingRect.width === 0 && floatingRect.height === 0) {
      return;
    }

    const { top, left } = computeAnchorPosition(
      anchorRect,
      { width: floatingRect.width, height: floatingRect.height },
      { width: window.innerWidth, height: window.innerHeight },
      currentOptions,
    );

    floating.style.position = "fixed";
    floating.style.margin = "0";
    floating.style.inset = "auto";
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
      floating.style.removeProperty("top");
      floating.style.removeProperty("left");
    },
  };
}
