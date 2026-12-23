export interface AeCollapsedBreadcrumbs<T> {
  leading: T[];
  collapsed: T[];
  trailing: T[];
}

export function collapseBreadcrumbs<T>(
  items: readonly T[],
  maxItems?: number,
): AeCollapsedBreadcrumbs<T> {
  if (!maxItems || maxItems < 2 || items.length <= maxItems) {
    return {
      leading: [...items],
      collapsed: [],
      trailing: [],
    };
  }

  const leadingCount = 1;
  const trailingCount = Math.max(1, maxItems - leadingCount);
  const splitEnd = items.length - trailingCount;

  return {
    leading: items.slice(0, leadingCount),
    collapsed: items.slice(leadingCount, splitEnd),
    trailing: items.slice(splitEnd),
  };
}

const NAMES = ".ae-breadcrumb a, .ae-breadcrumb__current, .ae-breadcrumb__text";

/** Gives breadcrumb names a `title` while they are cut short; an authored `title` is left alone. */
export function bindBreadcrumbTitles(root: HTMLElement): () => void {
  const added = new Set<HTMLElement>();

  const sync = (): void => {
    for (const el of root.querySelectorAll<HTMLElement>(NAMES)) {
      const cut = el.scrollWidth > el.clientWidth && el.clientWidth > 0;
      if (cut && (added.has(el) || !el.closest("[title]"))) {
        el.title = el.textContent?.trim() ?? "";
        added.add(el);
      } else if (!cut && added.delete(el)) {
        el.removeAttribute("title");
      }
    }
  };

  const observer = new ResizeObserver(sync);
  observer.observe(root);
  for (const el of root.querySelectorAll(NAMES)) {
    observer.observe(el);
  }

  return () => {
    observer.disconnect();
    for (const el of added) {
      el.removeAttribute("title");
    }
  };
}
