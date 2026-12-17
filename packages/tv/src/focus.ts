export type TvDirection = "left" | "right" | "up" | "down";

export interface TvBackKeyEvent {
  readonly key?: string;
  readonly keyCode?: number;
}

export interface TvFocusController {
  set(el: HTMLElement | null | undefined): void;
  refresh(): void;
  trap(root: ParentNode): () => void;
  setScope(root: ParentNode): void;
  reset(): void;
  readonly current: HTMLElement | null;
}

const FOCUS_SELECTOR = "[data-ae-tv-focus]";
const DIRECTION_KEYS: Record<string, TvDirection> = {
  ArrowLeft: "left",
  ArrowRight: "right",
  ArrowUp: "up",
  ArrowDown: "down",
};
const BACK_KEYS = new Set(["Escape", "Backspace", "GoBack", "BrowserBack"]);
const WEBOS_BACK_KEY_CODE = 461;
const TIZEN_RETURN_KEY_CODE = 10009;
const MENU_KEYS = new Set(["ContextMenu", "m", "M"]);

const zoneMemory = new WeakMap<Element, HTMLElement>();
let currentEl: HTMLElement | null = null;
let scopeRoot: ParentNode = typeof document !== "undefined" ? document : ({} as ParentNode);

export function isBack(event: TvBackKeyEvent): boolean {
  return (
    (event.key !== undefined && BACK_KEYS.has(event.key)) ||
    event.keyCode === WEBOS_BACK_KEY_CODE ||
    event.keyCode === TIZEN_RETURN_KEY_CODE
  );
}

function getFocusable(): HTMLElement[] {
  const root =
    scopeRoot instanceof Node && scopeRoot.isConnected ? scopeRoot : (scopeRoot = document);
  return Array.from(root.querySelectorAll<HTMLElement>(FOCUS_SELECTOR)).filter(
    (el) => el.getClientRects().length > 0 && !el.closest("[inert]"),
  );
}

function scrollIntoScrollAncestors(el: HTMLElement): void {
  for (
    let container = el.closest<HTMLElement>("[data-ae-tv-scroll]");
    container;
    container = container.parentElement?.closest<HTMLElement>("[data-ae-tv-scroll]") ?? null
  ) {
    const cr = container.getBoundingClientRect();
    const ar = el.getBoundingClientRect();
    const scale = cr.width / container.offsetWidth || 1;
    const pad = 16 * scale;
    const snapSelector = container.dataset.aeTvSnap;
    const snap = snapSelector ? el.closest<HTMLElement>(snapSelector) : null;

    const dx =
      ar.left < cr.left + pad
        ? ar.left - cr.left - pad
        : ar.right > cr.right - pad
          ? ar.right - cr.right + pad
          : 0;
    const dy = snap
      ? snap.getBoundingClientRect().top -
        cr.top -
        Number.parseFloat(getComputedStyle(container).paddingTop) * scale
      : ar.top < cr.top + pad
        ? ar.top - cr.top - pad
        : ar.bottom > cr.bottom - pad
          ? ar.bottom - cr.bottom + pad
          : 0;

    if (dx || dy) {
      container.scrollBy({ left: dx / scale, top: dy / scale });
    }
  }
}

function set(el: HTMLElement | null | undefined): void {
  if (!el) {
    return;
  }
  if (currentEl && currentEl !== el) {
    currentEl.classList.remove("is-focused");
  }
  currentEl = el;
  el.classList.add("is-focused");

  const zone = el.closest("[data-ae-tv-zone]");
  if (zone) {
    zoneMemory.set(zone, el);
  }
  scrollIntoScrollAncestors(el);
  el.dispatchEvent(new CustomEvent("ae-tv:focus", { bubbles: true }));
}

function refresh(): void {
  const list = getFocusable();
  if (list.length === 0) {
    if (currentEl) {
      currentEl.classList.remove("is-focused");
      currentEl = null;
    }
    return;
  }
  if (!currentEl || !list.includes(currentEl)) {
    const preferred = list.find((el) => el.hasAttribute("data-ae-tv-autofocus")) ?? list[0];
    set(preferred);
  }
}

function trap(root: ParentNode): () => void {
  const prevScope = scopeRoot;
  const prevCurrent = currentEl;
  scopeRoot = root;
  const list = getFocusable();
  set(list.find((el) => el.hasAttribute("data-ae-tv-autofocus")) ?? list[0]);

  return () => {
    scopeRoot = prevScope;
    if (prevCurrent && prevCurrent.isConnected) {
      set(prevCurrent);
    } else {
      refresh();
    }
  };
}

function setScope(root: ParentNode): void {
  scopeRoot = root;
}

function reset(): void {
  if (currentEl) {
    currentEl.classList.remove("is-focused");
    currentEl = null;
  }
  scopeRoot = document;
}

function zoneRestoreTarget(best: HTMLElement): HTMLElement {
  const zone = best.closest("[data-ae-tv-zone]");
  const currentZone = currentEl?.closest("[data-ae-tv-zone]");
  const memo = zone && zone !== currentZone ? zoneMemory.get(zone) : undefined;
  return memo && memo.isConnected && getFocusable().includes(memo) ? memo : best;
}

export function navigate(dir: TvDirection): void {
  if (!currentEl || !currentEl.isConnected) {
    refresh();
    return;
  }
  const moveEvent = new CustomEvent<{ dir: TvDirection }>("ae-tv:move", {
    bubbles: true,
    cancelable: true,
    detail: { dir },
  });
  if (!currentEl.dispatchEvent(moveEvent)) {
    return;
  }

  const horiz = dir === "left" || dir === "right";
  const sign = dir === "left" || dir === "up" ? -1 : 1;
  const a = currentEl.getBoundingClientRect();
  const mid = (r: DOMRect): [number, number] =>
    horiz
      ? [r.left + r.width / 2, r.top + r.height / 2]
      : [r.top + r.height / 2, r.left + r.width / 2];
  const [am, ac] = mid(a);

  let best: HTMLElement | null = null;
  let bestScore = Number.POSITIVE_INFINITY;
  const list = getFocusable();

  for (const requireOverlap of [true, false]) {
    for (const candidate of list) {
      if (candidate === currentEl) {
        continue;
      }
      const b = candidate.getBoundingClientRect();
      const [bm, bc] = mid(b);
      if ((bm - am) * sign <= 0) {
        continue;
      }
      const overlap = horiz
        ? b.top < a.bottom && b.bottom > a.top
        : b.left < a.right && b.right > a.left;
      if (requireOverlap && !overlap) {
        continue;
      }
      const gap = Math.max(
        0,
        horiz
          ? sign > 0
            ? b.left - a.right
            : a.left - b.right
          : sign > 0
            ? b.top - a.bottom
            : a.top - b.bottom,
      );
      const score = gap + Math.abs(bc - ac) * (requireOverlap ? 1 : 2);
      if (score < bestScore) {
        best = candidate;
        bestScore = score;
      }
    }
    if (best) {
      break;
    }
  }

  if (best) {
    set(zoneRestoreTarget(best));
  }
}

export function attachKeyboard(target: EventTarget = document): () => void {
  const onKeydown = (rawEvent: Event): void => {
    const e = rawEvent as KeyboardEvent;
    const eventTarget = e.target instanceof HTMLElement ? e.target : null;
    if (
      !e.key ||
      e.altKey ||
      e.ctrlKey ||
      e.metaKey ||
      (eventTarget &&
        (/^(INPUT|TEXTAREA|SELECT)$/.test(eventTarget.tagName) || eventTarget.isContentEditable)) ||
      getFocusable().length === 0
    ) {
      return;
    }

    const dir = DIRECTION_KEYS[e.key];
    const back = isBack(e);
    const menu = MENU_KEYS.has(e.key);
    if (!dir && e.key !== "Enter" && !back && !menu) {
      return;
    }

    e.preventDefault();
    if (dir) {
      navigate(dir);
    } else if (e.key === "Enter") {
      if (currentEl?.isConnected) {
        currentEl.click();
      } else {
        refresh();
      }
    } else {
      const dispatchHost = currentEl?.isConnected ? currentEl : document;
      dispatchHost.dispatchEvent(
        new CustomEvent(back ? "ae-tv:back" : "ae-tv:menu", {
          bubbles: true,
          cancelable: true,
        }),
      );
    }
  };

  target.addEventListener("keydown", onKeydown);
  return () => target.removeEventListener("keydown", onKeydown);
}

export const focus: TvFocusController = {
  set,
  refresh,
  trap,
  setScope,
  reset,
  get current() {
    return currentEl;
  },
};
