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
