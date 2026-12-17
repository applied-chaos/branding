import {
  attachAnchorPositioning,
  formatCount,
  formatNotificationsBellLabel,
  type AeAnchorHandle,
  type AeHandle,
  type AePlacement,
} from "@applied-entropy/core";
import { markInitialized, queryAllMatching, type AeInitContext } from "./lifecycle.js";

export interface AeNotificationsOptions {
  placement?: AePlacement;
  offset?: number;
  margin?: number;
  forceFallback?: boolean;
  baseLabel?: string;
  markReadOnClick?: boolean;
  onOpenChange?: (open: boolean) => void;
  onMarkAllRead?: () => void;
  onItemClick?: (item: HTMLElement) => void;
}

export interface AeNotificationsHandle extends AeHandle<AeNotificationsOptions> {
  readonly mode: "native" | "fallback";
  open: () => void;
  close: () => void;
  toggle: () => void;
  isOpen: () => boolean;
  getUnreadCount: () => number;
  markAllRead: () => void;
  markRead: (item: HTMLElement) => void;
  sync: () => void;
}

const activeNotifications = new WeakMap<HTMLElement, AeNotificationsHandle>();

export function createNotifications(
  trigger: HTMLElement,
  panel: HTMLElement,
  options: AeNotificationsOptions = {},
): AeNotificationsHandle {
  const existing = activeNotifications.get(panel);
  if (existing) {
    existing.update(options);
    return existing;
  }

  let current: AeNotificationsOptions = {
    placement: "bottom-end",
    baseLabel: "Notifications",
    markReadOnClick: true,
    ...options,
  };

  const addedPopoverAttr = !panel.hasAttribute("popover");
  if (addedPopoverAttr) {
    panel.setAttribute("popover", "auto");
  }

  let anchorHandle: AeAnchorHandle = attachAnchorPositioning(trigger, panel, {
    placement: current.placement,
    offset: current.offset,
    margin: current.margin,
    forceFallback: current.forceFallback,
  });

  const controller = new AbortController();
  const usesNativeInvoker = trigger.hasAttribute("popovertarget");
  let lastTrigger: HTMLElement | null = null;

  const isOpen = (): boolean => panel.matches(":popover-open");

  const getUnreadItems = (): HTMLElement[] =>
    Array.from(panel.querySelectorAll<HTMLElement>(".ae-notifications__item[data-unread]"));

  const getUnreadCount = (): number => getUnreadItems().length;

  const sync = (): void => {
    const count = getUnreadCount();
    trigger.setAttribute("aria-label", formatNotificationsBellLabel(count, current.baseLabel));

    const badge = trigger.querySelector<HTMLElement>(".ae-notifications__count");
    if (badge) {
      badge.textContent = count > 0 ? formatCount(count) : "";
      badge.hidden = count === 0;
    }

    const markButtons = panel.querySelectorAll<HTMLButtonElement>(
      "[data-ae-notifications-mark-read], [data-mark-read]",
    );
    for (const btn of markButtons) {
      btn.disabled = count === 0;
    }
  };

  const markRead = (item: HTMLElement): void => {
    if (item.hasAttribute("data-unread")) {
      item.removeAttribute("data-unread");
      sync();
    }
  };

  const markAllRead = (): void => {
    for (const item of getUnreadItems()) {
      item.removeAttribute("data-unread");
    }
    sync();
    current.onMarkAllRead?.();
  };

  const open = (): void => {
    if (!isOpen() && typeof panel.showPopover === "function") {
      lastTrigger =
        document.activeElement instanceof HTMLElement ? document.activeElement : trigger;
      panel.showPopover();
      trigger.setAttribute("aria-expanded", "true");
      anchorHandle.update({
        placement: current.placement,
        offset: current.offset,
        margin: current.margin,
      });
    }
  };

  const close = (): void => {
    if (isOpen() && typeof panel.hidePopover === "function") {
      panel.hidePopover();
      trigger.setAttribute("aria-expanded", "false");
    }
  };

  const toggle = (): void => {
    if (isOpen()) {
      close();
    } else {
      open();
    }
  };

  if (!usesNativeInvoker) {
    trigger.addEventListener(
      "click",
      () => {
        toggle();
      },
      { signal: controller.signal },
    );
  }

  panel.addEventListener(
    "beforetoggle",
    (event) => {
      if ("newState" in event) {
        const nextOpen = (event as ToggleEvent).newState === "open";
        if (nextOpen && !lastTrigger) {
          lastTrigger =
            document.activeElement instanceof HTMLElement && !panel.contains(document.activeElement)
              ? document.activeElement
              : trigger;
        }
        trigger.setAttribute("aria-expanded", String(nextOpen));
      }
    },
    { signal: controller.signal },
  );

  panel.addEventListener(
    "toggle",
    (event) => {
      const nextOpen = "newState" in event ? (event as ToggleEvent).newState === "open" : isOpen();
      trigger.setAttribute("aria-expanded", String(nextOpen));
      if (nextOpen) {
        anchorHandle.update({
          placement: current.placement,
          offset: current.offset,
          margin: current.margin,
        });
        panel.querySelector<HTMLElement>("[autofocus]")?.focus();
      } else if (
        lastTrigger &&
        lastTrigger.isConnected &&
        (document.activeElement === document.body || document.activeElement === null)
      ) {
        lastTrigger.focus();
        lastTrigger = null;
      }
      current.onOpenChange?.(nextOpen);
    },
    { signal: controller.signal },
  );

  panel.addEventListener(
    "click",
    (event) => {
      const raw = event.target;
      if (!(raw instanceof Element)) {
        return;
      }

      const markBtn = raw.closest<HTMLButtonElement>(
        "[data-ae-notifications-mark-read], [data-mark-read]",
      );
      if (markBtn && !markBtn.disabled) {
        markAllRead();
        return;
      }

      const item = raw.closest<HTMLElement>(".ae-notifications__item");
      if (item && panel.contains(item)) {
        if (current.markReadOnClick !== false) {
          markRead(item);
        }
        current.onItemClick?.(item);
      }
    },
    { signal: controller.signal },
  );

  trigger.setAttribute("aria-expanded", String(isOpen()));
  sync();

  const handle: AeNotificationsHandle = {
    get mode() {
      return anchorHandle.mode;
    },
    open,
    close,
    toggle,
    isOpen,
    getUnreadCount,
    markAllRead,
    markRead,
    sync,
    update(nextOptions?: Partial<AeNotificationsOptions>) {
      if (!nextOptions) {
        sync();
        anchorHandle.update();
        return;
      }
      const forceChanged =
        nextOptions.forceFallback !== undefined &&
        nextOptions.forceFallback !== current.forceFallback;
      current = { ...current, ...nextOptions };
      if (forceChanged) {
        anchorHandle.destroy();
        anchorHandle = attachAnchorPositioning(trigger, panel, {
          placement: current.placement,
          offset: current.offset,
          margin: current.margin,
          forceFallback: current.forceFallback,
        });
      } else {
        anchorHandle.update({
          placement: current.placement,
          offset: current.offset,
          margin: current.margin,
        });
      }
      sync();
    },
    destroy() {
      controller.abort();
      anchorHandle.destroy();
      if (addedPopoverAttr) {
        panel.removeAttribute("popover");
      }
      activeNotifications.delete(panel);
    },
  };

  activeNotifications.set(panel, handle);
  return handle;
}

export function initNotifications(root: ParentNode, _context: AeInitContext): () => void {
  const handles: AeNotificationsHandle[] = [];
  const doc = root instanceof Document ? root : (root.ownerDocument ?? document);

  for (const trigger of queryAllMatching<HTMLElement>(root, "[popovertarget]")) {
    const targetId = trigger.getAttribute("popovertarget");
    if (!targetId) {
      continue;
    }
    const panel = doc.getElementById(targetId);
    if (!panel || !panel.matches(".ae-notifications") || activeNotifications.has(panel)) {
      continue;
    }
    markInitialized(trigger, "notifications");
    markInitialized(panel, "notifications");
    handles.push(createNotifications(trigger, panel));
  }

  return () => {
    while (handles.length > 0) {
      handles.pop()?.destroy();
    }
  };
}
