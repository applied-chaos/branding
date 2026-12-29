import {
  attachAnchorPositioning,
  type AeAnchorHandle,
  type AePlacement,
} from "@applied-entropy/core";
import { onBeforeUnmount, onMounted, ref, watch, type Ref } from "vue";

export interface UseAnchoredPopoverOptions {
  hostRef: Ref<HTMLElement | null>;
  popoverRef: Ref<HTMLElement | null>;
  open: Ref<boolean>;
  uid: string;
  placement: () => AePlacement;
  offset: () => number;
  margin: () => number;
  forceFallback: () => boolean;
  onOpen?: (popoverEl: HTMLElement | null) => void;
  onClose?: () => void;
}

export interface UseAnchoredPopoverReturn {
  mode: Ref<"native" | "fallback">;
  show: () => void;
  hide: () => void;
  toggle: () => void;
  handleBeforeToggle: (event: Event) => void;
  handleToggle: (event: Event) => void;
}

function resolveFocusedTrigger(popoverEl: HTMLElement | null): HTMLElement | null {
  const active = document.activeElement;
  if (
    active instanceof HTMLElement &&
    active !== document.body &&
    active !== document.documentElement &&
    !popoverEl?.contains(active)
  ) {
    return active;
  }
  return null;
}

export function useAnchoredPopover(options: UseAnchoredPopoverOptions): UseAnchoredPopoverReturn {
  const mode = ref<"native" | "fallback">("native");
  let anchorHandle: AeAnchorHandle | null = null;
  let lastTrigger: HTMLElement | null = null;
  let browserTarget: boolean | null = null;

  function resolveTrigger(): HTMLElement | null {
    const host = options.hostRef.value;
    if (!host) {
      return null;
    }
    const byTarget = host.querySelector<HTMLElement>(`[popovertarget="${options.uid}"]`);
    if (byTarget) {
      return byTarget;
    }
    for (const child of host.children) {
      if (child instanceof HTMLElement && child !== options.popoverRef.value) {
        return child;
      }
    }
    return null;
  }

  function updateAnchor(): void {
    anchorHandle?.update({
      placement: options.placement(),
      offset: options.offset(),
      margin: options.margin(),
    });
  }

  function attachAnchor(): void {
    anchorHandle?.destroy();
    anchorHandle = null;
    const trigger = resolveTrigger();
    const pop = options.popoverRef.value;
    if (!trigger || !pop) {
      return;
    }
    anchorHandle = attachAnchorPositioning(trigger, pop, {
      placement: options.placement(),
      offset: options.offset(),
      margin: options.margin(),
      forceFallback: options.forceFallback(),
    });
    mode.value = anchorHandle.mode;
  }

  function syncPopoverState(nextOpen: boolean): void {
    const pop = options.popoverRef.value;
    if (!pop || typeof pop.showPopover !== "function" || browserTarget === nextOpen) {
      return;
    }
    const currentlyOpen = pop.matches(":popover-open");
    if (nextOpen && !currentlyOpen) {
      lastTrigger = resolveFocusedTrigger(pop) ?? resolveTrigger();
      pop.showPopover();
      updateAnchor();
      options.onOpen?.(pop);
    } else if (!nextOpen && currentlyOpen) {
      pop.hidePopover();
    }
  }

  function show(): void {
    options.open.value = true;
  }

  function hide(): void {
    options.open.value = false;
  }

  function toggle(): void {
    options.open.value = !options.open.value;
  }

  function handleBeforeToggle(event: Event): void {
    if ("newState" in event) {
      const nextOpen = (event as ToggleEvent).newState === "open";
      if (nextOpen) {
        const focused = resolveFocusedTrigger(options.popoverRef.value);
        if (focused) {
          lastTrigger = focused;
        } else if (!lastTrigger) {
          lastTrigger = resolveTrigger();
        }
      }
      // The model's watcher runs before the browser has finished, when show/hidePopover() would throw.
      browserTarget = nextOpen;
      // Always assign: a parent-bound model reads stale until re-render, and ignores repeats itself.
      options.open.value = nextOpen;
      queueMicrotask(() => {
        browserTarget = null;
      });
    }
  }

  function handleToggle(event: Event): void {
    const pop = options.popoverRef.value;
    const nextOpen =
      "newState" in event
        ? (event as ToggleEvent).newState === "open"
        : Boolean(pop?.matches(":popover-open"));
    if (options.open.value !== nextOpen) {
      options.open.value = nextOpen;
    }
    if (nextOpen) {
      updateAnchor();
      options.onOpen?.(pop);
    } else {
      options.onClose?.();
      if (
        lastTrigger &&
        lastTrigger.isConnected &&
        (document.activeElement === document.body || document.activeElement === null)
      ) {
        lastTrigger.focus();
      }
      lastTrigger = null;
    }
  }

  watch(options.open, (nextOpen) => {
    syncPopoverState(nextOpen);
  });

  watch(
    () =>
      [options.placement(), options.offset(), options.margin(), options.forceFallback()] as const,
    () => {
      attachAnchor();
      if (options.open.value) {
        updateAnchor();
      }
    },
  );

  onMounted(() => {
    attachAnchor();
    if (options.open.value) {
      syncPopoverState(true);
    }
  });

  onBeforeUnmount(() => {
    anchorHandle?.destroy();
    anchorHandle = null;
  });

  return {
    mode,
    show,
    hide,
    toggle,
    handleBeforeToggle,
    handleToggle,
  };
}
