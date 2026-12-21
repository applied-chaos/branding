import {
  getNextRovingIndex,
  isRovingKey,
  revealInScroller,
  type AeHandle,
  type AeRovingOrientation,
} from "@applied-entropy/core";
import { markInitialized, queryAllMatching, type AeInitContext } from "./lifecycle.js";

export interface AeTabsOptions {
  orientation?: AeRovingOrientation;
  loop?: boolean;
  onChange?: (tabId: string, index: number) => void;
}

export interface AeTabsHandle extends AeHandle<AeTabsOptions> {
  getActiveId: () => string | null;
  select: (tabIdOrElement: string | HTMLElement) => void;
}

const activeTabs = new WeakMap<HTMLElement, AeTabsHandle>();

function resolveTablist(container: HTMLElement): HTMLElement | null {
  if (container.getAttribute("role") === "tablist") {
    return container;
  }
  return container.querySelector<HTMLElement>('[role="tablist"]');
}

function getAllTabs(tablist: HTMLElement): HTMLElement[] {
  return Array.from(tablist.querySelectorAll<HTMLElement>('[role="tab"]'));
}

function isTabDisabled(tab: HTMLElement): boolean {
  if (tab instanceof HTMLButtonElement && tab.disabled) {
    return true;
  }
  return tab.getAttribute("aria-disabled") === "true";
}

function getEnabledTabs(tablist: HTMLElement): HTMLElement[] {
  return getAllTabs(tablist).filter((tab) => !isTabDisabled(tab));
}

function applyTabSelection(tablist: HTMLElement, target: HTMLElement, emitEvent: boolean): number {
  const tabs = getAllTabs(tablist);
  let selectedIndex = -1;
  tabs.forEach((tab, index) => {
    const selected = tab === target;
    if (selected) {
      selectedIndex = index;
    }
    tab.setAttribute("aria-selected", String(selected));
    tab.tabIndex = selected ? 0 : -1;
    const panelId = tab.getAttribute("aria-controls");
    if (panelId) {
      const panel = document.getElementById(panelId);
      if (panel) {
        panel.hidden = !selected;
      }
    }
  });

  revealInScroller(tablist, target);

  if (emitEvent && selectedIndex >= 0) {
    tablist.dispatchEvent(
      new CustomEvent("ae:change", {
        bubbles: true,
        detail: { tabId: target.id, index: selectedIndex },
      }),
    );
  }
  return selectedIndex;
}

export function createTabs(container: HTMLElement, options: AeTabsOptions = {}): AeTabsHandle {
  const tablist = resolveTablist(container);
  if (!tablist) {
    return {
      getActiveId: () => null,
      select: () => {},
      update: () => {},
      destroy: () => {},
    };
  }

  activeTabs.get(tablist)?.destroy();

  let current: AeTabsOptions = { ...options };
  const controller = new AbortController();

  const getOrientation = (): AeRovingOrientation =>
    current.orientation ??
    (tablist.getAttribute("aria-orientation") === "vertical" ? "vertical" : "horizontal");

  const select = (tabIdOrElement: string | HTMLElement, emitEvent = true): void => {
    const tabs = getAllTabs(tablist);
    const target =
      typeof tabIdOrElement === "string"
        ? tabs.find((tab) => tab.id === tabIdOrElement)
        : tabIdOrElement;
    if (!target || !tabs.includes(target) || isTabDisabled(target)) {
      return;
    }
    const index = applyTabSelection(tablist, target, emitEvent);
    if (emitEvent && index >= 0) {
      current.onChange?.(target.id, index);
    }
  };

  const initial =
    getAllTabs(tablist).find((tab) => tab.getAttribute("aria-selected") === "true") ??
    getEnabledTabs(tablist)[0];
  if (initial) {
    applyTabSelection(tablist, initial, false);
  }

  tablist.addEventListener(
    "click",
    (event) => {
      const rawTarget = event.target;
      if (!(rawTarget instanceof Element)) {
        return;
      }
      const tab = rawTarget.closest<HTMLElement>('[role="tab"]');
      if (!tab || !tablist.contains(tab) || isTabDisabled(tab)) {
        return;
      }
      select(tab, true);
    },
    { signal: controller.signal },
  );

  tablist.addEventListener(
    "keydown",
    (event) => {
      const orientation = getOrientation();
      if (!isRovingKey(event.key, orientation)) {
        return;
      }
      const rawTarget = event.target;
      if (!(rawTarget instanceof Element)) {
        return;
      }
      const tab = rawTarget.closest<HTMLElement>('[role="tab"]');
      if (!tab || !tablist.contains(tab)) {
        return;
      }
      const enabled = getEnabledTabs(tablist);
      const currentIndex = enabled.indexOf(tab);
      if (currentIndex === -1) {
        return;
      }
      const nextIndex = getNextRovingIndex(currentIndex, enabled.length, event.key, {
        orientation,
        loop: current.loop ?? true,
      });
      if (nextIndex === null) {
        return;
      }
      event.preventDefault();
      const nextTab = enabled[nextIndex]!;
      nextTab.focus();
      select(nextTab, true);
    },
    { signal: controller.signal },
  );

  const handle: AeTabsHandle = {
    getActiveId: () => {
      const active = getAllTabs(tablist).find(
        (tab) => tab.getAttribute("aria-selected") === "true",
      );
      return active?.id ?? null;
    },
    select: (tabIdOrElement) => select(tabIdOrElement, true),
    update(nextOptions?: Partial<AeTabsOptions>) {
      if (nextOptions) {
        current = { ...current, ...nextOptions };
      }
    },
    destroy() {
      controller.abort();
      if (activeTabs.get(tablist) === handle) {
        activeTabs.delete(tablist);
      }
    },
  };

  activeTabs.set(tablist, handle);
  return handle;
}

export function initTabs(root: ParentNode, _context: AeInitContext): () => void {
  const handles: AeTabsHandle[] = [];
  for (const tablist of queryAllMatching<HTMLElement>(root, '[role="tablist"]')) {
    if (!markInitialized(tablist, "tabs")) {
      continue;
    }
    handles.push(createTabs(tablist));
  }

  return () => {
    while (handles.length > 0) {
      handles.pop()?.destroy();
    }
  };
}
