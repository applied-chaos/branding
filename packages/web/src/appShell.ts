import {
  isRailAutoViewport,
  parseRailPreference,
  readRailPreference,
  writeRailPreference,
  type AeHandle,
  type AeRailPreference,
} from "@applied-entropy/core";
import { markInitialized, queryAllMatching, type AeInitContext } from "./lifecycle.js";

export interface AeAppShellOptions {
  railKey?: string;
  onRailChange?: (collapsed: boolean) => void;
}

export interface AeAppShellHandle extends AeHandle<AeAppShellOptions> {
  isCollapsed: () => boolean;
  isPeeking: () => boolean;
  setCollapsed: (collapsed: boolean) => void;
  toggle: () => void;
}

const activeShells = new WeakMap<HTMLElement, AeAppShellHandle>();
const handledShellEvents = new WeakSet<Event>();

const EDITABLE_SELECTOR =
  "input, textarea, select, [contenteditable]:not([contenteditable='false'])";

function getSidebarHost(app: HTMLElement): HTMLElement | null {
  return app.querySelector<HTMLElement>(".ae-app__sidebar");
}

function isRailCssActive(app: HTMLElement): boolean {
  const sidebar = getSidebarHost(app);
  if (!sidebar) {
    return false;
  }
  return getComputedStyle(sidebar).getPropertyValue("--ae-rail-on").trim() === "1";
}

function isPeekable(app: HTMLElement): boolean {
  return !app.classList.contains("ae-app--rail-nopeek");
}

const FOCUSABLE_SELECTOR =
  "a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), summary, [tabindex]:not([tabindex='-1'])";

function isDrawerOpen(app: HTMLElement): boolean {
  const sidebar = getSidebarHost(app);
  return !!sidebar?.hasAttribute("data-open") && getComputedStyle(sidebar).position === "absolute";
}

function revealCurrentLink(app: HTMLElement): void {
  const body = getSidebarHost(app)?.querySelector<HTMLElement>(".ae-sidebar__body");
  const link = body?.querySelector<HTMLElement>("[aria-current]");
  if (!body || !link) {
    return;
  }
  const area = body.getBoundingClientRect();
  const box = link.getBoundingClientRect();
  if (box.height > 0 && (box.top < area.top || box.bottom > area.bottom)) {
    body.scrollTop += box.top - area.top - (area.height - box.height) / 2;
  }
}

function syncAppRailDom(app: HTMLElement): boolean {
  if (app.classList.contains("ae-app--rail-auto")) {
    const autoActive =
      isRailAutoViewport(window.innerWidth) && parseRailPreference(app.dataset.rail) !== "off";
    app.toggleAttribute("data-rail-auto", autoActive);
  } else {
    app.removeAttribute("data-rail-auto");
  }

  const collapsed = isRailCssActive(app);
  if (!collapsed) {
    app.removeAttribute("data-peek");
  }

  for (const button of app.querySelectorAll<HTMLElement>("[data-ae-rail-toggle]")) {
    // The flipping label names the action directly, so omit aria-expanded to avoid double announcement.
    button.removeAttribute("aria-expanded");
    const label = button.querySelector<HTMLElement>(".ae-sidebar__label") ?? button;
    label.textContent = collapsed ? "Expand sidebar" : "Collapse sidebar";
    const icon = button.querySelector<HTMLElement>(".ae-i");
    if (icon) {
      icon.classList.replace(
        `ae-i-layout-sidebar-left-${collapsed ? "collapse" : "expand"}`,
        `ae-i-layout-sidebar-left-${collapsed ? "expand" : "collapse"}`,
      );
    }
  }

  const needsTooltips = collapsed && !isPeekable(app);
  for (const el of app.querySelectorAll<HTMLElement>(
    ".ae-sidebar__link, .ae-sidebar__user, .ae-sidebar__switcher",
  )) {
    const name = el
      .querySelector<HTMLElement>(
        ".ae-sidebar__label, .ae-sidebar__user-name, .ae-sidebar__product-name",
      )
      ?.textContent?.trim();
    if (needsTooltips && name && !el.title) {
      el.title = name;
      el.dataset.aeRailTitle = "";
    } else if (!needsTooltips && "aeRailTitle" in el.dataset) {
      el.removeAttribute("title");
      delete el.dataset.aeRailTitle;
    }
  }

  return collapsed;
}

function destroyExistingShell(app: HTMLElement): void {
  activeShells.get(app)?.destroy();
}

export function createAppShell(
  app: HTMLElement,
  options: AeAppShellOptions = {},
): AeAppShellHandle {
  destroyExistingShell(app);

  let current: AeAppShellOptions = { ...options };
  const controller = new AbortController();
  let peekTimer: ReturnType<typeof setTimeout> | undefined;
  let heldUntilLeave = false;
  let raf1 = 0;
  let raf2 = 0;

  const getRailKey = (): string | undefined => current.railKey ?? app.dataset.aeRailKey;

  const stored = readRailPreference(getRailKey());
  if (stored && !app.dataset.rail) {
    app.dataset.rail = stored;
  }

  const schedulePeek = (ms: number, fn: () => void) => {
    clearTimeout(peekTimer);
    peekTimer = setTimeout(fn, ms);
  };

  const peekOpen = (ms: number, openedBy: "pointer" | "focus") => {
    if (!isPeekable(app) || heldUntilLeave || app.hasAttribute("data-peek")) {
      return;
    }
    if (!isRailCssActive(app)) {
      return;
    }
    schedulePeek(ms, () => {
      if (isRailCssActive(app)) {
        app.setAttribute("data-peek", openedBy);
      }
    });
  };

  const peekClose = (openedBy: string | undefined) => {
    if (!openedBy) {
      return;
    }
    schedulePeek(120, () => {
      const side = getSidebarHost(app);
      if (!side) {
        return;
      }
      if (
        app.dataset.peek !== openedBy ||
        side.querySelector(":popover-open") ||
        (openedBy === "pointer"
          ? side.matches(":hover")
          : Boolean(side.querySelector(":focus-visible")))
      ) {
        return;
      }
      app.removeAttribute("data-peek");
    });
  };

  const setCollapsed = (collapsed: boolean) => {
    const pref: AeRailPreference = collapsed ? "on" : "off";
    app.dataset.rail = pref;
    app.removeAttribute("data-peek");
    writeRailPreference(getRailKey(), pref);
    const active = syncAppRailDom(app);
    current.onRailChange?.(active);
    app.dispatchEvent(
      new CustomEvent("ae:rail-change", { bubbles: true, detail: { collapsed: active } }),
    );
  };

  const toggle = () => {
    setCollapsed(!isRailCssActive(app));
  };

  let drawerOpen = false;
  const syncDrawer = () => {
    const open = isDrawerOpen(app);
    if (open === drawerOpen) {
      return;
    }
    drawerOpen = open;
    const main = app.querySelector<HTMLElement>(".ae-app__main");
    if (main) {
      main.inert = open;
    }
    if (open) {
      getSidebarHost(app)?.querySelector<HTMLElement>(FOCUSABLE_SELECTOR)?.focus();
    }
  };

  syncAppRailDom(app);
  revealCurrentLink(app);
  syncDrawer();

  let resizeObserver: ResizeObserver | undefined;
  if (typeof ResizeObserver !== "undefined") {
    resizeObserver = new ResizeObserver(() => {
      syncAppRailDom(app);
      syncDrawer();
    });
    resizeObserver.observe(app);
  }

  const mutationObserver = new MutationObserver(() => {
    syncAppRailDom(app);
  });
  mutationObserver.observe(app, { attributes: true, attributeFilter: ["class", "data-rail"] });

  const drawerObserver = new MutationObserver(syncDrawer);

  window.addEventListener("resize", () => syncAppRailDom(app), { signal: controller.signal });

  app.addEventListener(
    "click",
    (event) => {
      if (handledShellEvents.has(event)) {
        return;
      }
      const rawTarget = event.target;
      if (!(rawTarget instanceof Element)) {
        return;
      }
      if (drawerOpen && rawTarget === app) {
        const opener = app.querySelector<HTMLElement>(
          '[data-ae-toggle][aria-expanded="true"].ae-app__toggle',
        );
        opener?.click();
        opener?.focus();
        return;
      }
      const button = rawTarget.closest<HTMLElement>("[data-ae-rail-toggle]");
      if (!button || !app.contains(button)) {
        return;
      }
      handledShellEvents.add(event);
      toggle();
    },
    { signal: controller.signal },
  );

  const sidebarHost = getSidebarHost(app);
  if (sidebarHost) {
    drawerObserver.observe(sidebarHost, { attributes: true, attributeFilter: ["data-open"] });
    sidebarHost.addEventListener(
      "pointerover",
      (event) => {
        if (event.pointerType === "touch") {
          return;
        }
        if (event.relatedTarget instanceof Node && sidebarHost.contains(event.relatedTarget)) {
          return;
        }
        peekOpen(150, "pointer");
      },
      { signal: controller.signal },
    );

    sidebarHost.addEventListener(
      "pointerout",
      (event) => {
        if (event.relatedTarget instanceof Node && sidebarHost.contains(event.relatedTarget)) {
          return;
        }
        heldUntilLeave = false;
        peekClose("pointer");
      },
      { signal: controller.signal },
    );

    sidebarHost.addEventListener(
      "focusin",
      (event) => {
        if (event.target instanceof Element && event.target.matches(":focus-visible")) {
          peekOpen(0, "focus");
        }
      },
      { signal: controller.signal },
    );

    sidebarHost.addEventListener(
      "focusout",
      (event) => {
        if (event.relatedTarget instanceof Node && sidebarHost.contains(event.relatedTarget)) {
          return;
        }
        heldUntilLeave = false;
        peekClose("focus");
      },
      { signal: controller.signal },
    );

    sidebarHost.addEventListener(
      "toggle",
      (event) => {
        const toggleEvent = event as Event & { newState?: string };
        if (toggleEvent.newState === "closed") {
          peekClose(app.dataset.peek);
        }
      },
      { capture: true, signal: controller.signal },
    );
  }

  document.addEventListener(
    "keydown",
    (event) => {
      if (event.key === "Escape" && app.hasAttribute("data-peek")) {
        if (getSidebarHost(app)?.querySelector(":popover-open")) {
          return;
        }
        app.removeAttribute("data-peek");
        heldUntilLeave = true;
        return;
      }

      if (
        event.key === "[" &&
        !event.ctrlKey &&
        !event.metaKey &&
        !event.altKey &&
        !event.defaultPrevented &&
        !handledShellEvents.has(event)
      ) {
        const rawTarget = event.target;
        if (rawTarget instanceof Element && rawTarget.closest(EDITABLE_SELECTOR)) {
          return;
        }
        const focusedApp =
          rawTarget instanceof Element ? rawTarget.closest<HTMLElement>(".ae-app") : null;
        if (focusedApp && focusedApp !== app) {
          return;
        }
        const button = app.querySelector<HTMLElement>("[data-ae-rail-toggle]");
        if (button && button.offsetParent !== null) {
          handledShellEvents.add(event);
          event.preventDefault();
          toggle();
        }
      }
    },
    { signal: controller.signal },
  );

  // Defer rail width transitions until after initial paint to prevent load-time animation flashes.
  raf1 = requestAnimationFrame(() => {
    raf2 = requestAnimationFrame(() => {
      app.setAttribute("data-rail-animate", "");
    });
  });

  const handle: AeAppShellHandle = {
    isCollapsed: () => isRailCssActive(app),
    isPeeking: () => app.hasAttribute("data-peek"),
    setCollapsed,
    toggle,
    update(nextOptions?: Partial<AeAppShellOptions>) {
      if (nextOptions) {
        current = { ...current, ...nextOptions };
      }
      syncAppRailDom(app);
    },
    destroy() {
      controller.abort();
      clearTimeout(peekTimer);
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
      resizeObserver?.disconnect();
      mutationObserver.disconnect();
      drawerObserver.disconnect();
      if (drawerOpen) {
        app.querySelector<HTMLElement>(".ae-app__main")?.removeAttribute("inert");
      }
      if (activeShells.get(app) === handle) {
        activeShells.delete(app);
      }
    },
  };

  activeShells.set(app, handle);
  return handle;
}

export function initAppShells(root: ParentNode, _context: AeInitContext): () => void {
  const handles: AeAppShellHandle[] = [];
  for (const app of queryAllMatching<HTMLElement>(root, ".ae-app")) {
    if (!getSidebarHost(app) || !markInitialized(app, "app-shell")) {
      continue;
    }
    handles.push(createAppShell(app));
  }

  return () => {
    while (handles.length > 0) {
      handles.pop()?.destroy();
    }
  };
}
