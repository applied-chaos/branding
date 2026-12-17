import { computeActiveSectionId, type AeHandle } from "@applied-entropy/core";
import { markInitialized, queryAllMatching, type AeInitContext } from "./lifecycle.js";

export interface AeAnchorNavOptions {
  container?: HTMLElement | null;
  offset?: number;
  onChange?: (activeId: string | null) => void;
}

export interface AeAnchorNavHandle extends AeHandle<AeAnchorNavOptions> {
  getActiveId: () => string | null;
  refresh: () => void;
}

const activeAnchorNavs = new WeakMap<HTMLElement, AeAnchorNavHandle>();

function resolveScrollContainer(
  nav: HTMLElement,
  explicit?: HTMLElement | null,
): HTMLElement | null {
  if (explicit !== undefined) {
    return explicit;
  }
  const spyId = nav.dataset.aeSpy;
  if (spyId) {
    return document.getElementById(spyId);
  }
  return null;
}

export function createAnchorNav(
  nav: HTMLElement,
  options: AeAnchorNavOptions = {},
): AeAnchorNavHandle {
  activeAnchorNavs.get(nav)?.destroy();

  let current: AeAnchorNavOptions = { ...options };
  let activeId: string | null = null;
  let controller = new AbortController();
  let observer: IntersectionObserver | undefined;

  const getLinks = (): HTMLAnchorElement[] =>
    Array.from(nav.querySelectorAll<HTMLAnchorElement>('a[href^="#"]'));

  const setActiveLink = (nextId: string | null) => {
    if (nextId === activeId && nextId !== null) {
      return;
    }
    activeId = nextId;
    for (const link of getLinks()) {
      const matches = nextId !== null && link.hash === `#${nextId}`;
      if (matches) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    }
    current.onChange?.(activeId);
  };

  const evaluate = () => {
    const pane = resolveScrollContainer(nav, current.container);
    const paneTop = pane ? pane.getBoundingClientRect().top : 0;
    const sections: Array<{ id: string; top: number }> = [];

    for (const link of getLinks()) {
      const id = link.hash.slice(1);
      if (!id) {
        continue;
      }
      const section = document.getElementById(id);
      if (!section) {
        continue;
      }
      sections.push({
        id,
        top: section.getBoundingClientRect().top - paneTop,
      });
    }

    const nextId = computeActiveSectionId(sections, {
      offset: current.offset ?? 100,
      scrollTop: pane ? pane.scrollTop : window.scrollY,
      clientHeight: pane ? pane.clientHeight : window.innerHeight,
      scrollHeight: pane ? pane.scrollHeight : document.documentElement.scrollHeight,
    });
    setActiveLink(nextId);
  };

  const bind = () => {
    controller.abort();
    observer?.disconnect();
    controller = new AbortController();

    const pane = resolveScrollContainer(nav, current.container);
    const scrollTarget: EventTarget = pane ?? window;
    scrollTarget.addEventListener("scroll", evaluate, { passive: true, signal: controller.signal });
    window.addEventListener("resize", evaluate, { passive: true, signal: controller.signal });

    if (typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver(
        () => {
          evaluate();
        },
        { root: pane, rootMargin: "0px 0px -70% 0px" },
      );
      for (const link of getLinks()) {
        const id = link.hash.slice(1);
        const section = id ? document.getElementById(id) : null;
        if (section) {
          observer.observe(section);
        }
      }
    }

    evaluate();
  };

  bind();

  const handle: AeAnchorNavHandle = {
    getActiveId: () => activeId,
    refresh: evaluate,
    update(nextOptions?: Partial<AeAnchorNavOptions>) {
      if (nextOptions) {
        current = { ...current, ...nextOptions };
      }
      bind();
    },
    destroy() {
      controller.abort();
      observer?.disconnect();
      if (activeAnchorNavs.get(nav) === handle) {
        activeAnchorNavs.delete(nav);
      }
    },
  };

  activeAnchorNavs.set(nav, handle);
  return handle;
}

export function initAnchorNavs(root: ParentNode, _context: AeInitContext): () => void {
  const handles: AeAnchorNavHandle[] = [];
  for (const nav of queryAllMatching<HTMLElement>(root, "[data-ae-spy]")) {
    if (!markInitialized(nav, "anchor-nav")) {
      continue;
    }
    handles.push(createAnchorNav(nav));
  }

  return () => {
    while (handles.length > 0) {
      handles.pop()?.destroy();
    }
  };
}
