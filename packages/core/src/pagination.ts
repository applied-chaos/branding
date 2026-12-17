import { clamp } from "./math.js";

export type AePaginationToken =
  | { type: "page"; page: number; current: boolean; optional: boolean }
  | { type: "gap"; key: string };

export interface AePaginationRangeOptions {
  page: number;
  totalPages: number;
  siblingCount?: number;
  boundaryCount?: number;
}

export interface AePaginationSummaryOptions {
  page: number;
  pageSize: number;
  totalItems: number;
  itemLabel?: string;
  locale?: string;
}

function range(start: number, end: number): number[] {
  const out: number[] = [];
  for (let i = start; i <= end; i += 1) {
    out.push(i);
  }
  return out;
}

export function computePaginationRange(options: AePaginationRangeOptions): AePaginationToken[] {
  const totalPages = Math.floor(options.totalPages);
  if (totalPages <= 0) {
    return [];
  }
  const currentPage = clamp(Math.floor(options.page), 1, totalPages);
  const siblingCount = Math.max(0, Math.floor(options.siblingCount ?? 1));
  const boundaryCount = Math.max(1, Math.floor(options.boundaryCount ?? 1));

  // Total slots: boundary*2 + sibling*2 + current + 2 gaps
  const totalVisible = boundaryCount * 2 + siblingCount * 2 + 3;

  let items: Array<number | "gap-start" | "gap-end">;

  if (totalPages <= totalVisible) {
    items = range(1, totalPages);
  } else {
    const startPages = range(1, boundaryCount);
    const endPages = range(totalPages - boundaryCount + 1, totalPages);

    const siblingsStart = Math.max(
      Math.min(currentPage - siblingCount, totalPages - boundaryCount - siblingCount * 2 - 1),
      boundaryCount + 2,
    );
    const siblingsEnd = Math.min(
      Math.max(currentPage + siblingCount, boundaryCount + siblingCount * 2 + 2),
      totalPages - boundaryCount - 1,
    );

    items = [...startPages];

    if (siblingsStart > boundaryCount + 2) {
      items.push("gap-start");
    } else if (boundaryCount + 1 < totalPages - boundaryCount) {
      items.push(boundaryCount + 1);
    }

    items.push(...range(siblingsStart, siblingsEnd));

    if (siblingsEnd < totalPages - boundaryCount - 1) {
      items.push("gap-end");
    } else if (totalPages - boundaryCount > boundaryCount) {
      items.push(totalPages - boundaryCount);
    }

    items.push(...endPages);
  }

  return items.map((entry): AePaginationToken => {
    if (typeof entry === "string") {
      return { type: "gap", key: entry };
    }
    const isEssential =
      entry === 1 ||
      entry === totalPages ||
      entry === currentPage ||
      Math.abs(entry - currentPage) === 1;
    return {
      type: "page",
      page: entry,
      current: entry === currentPage,
      optional: !isEssential,
    };
  });
}

export function formatPaginationSummary(options: AePaginationSummaryOptions): string {
  const { page, pageSize, totalItems, itemLabel = "items", locale = "en-GB" } = options;
  const nf = (n: number) => n.toLocaleString(locale);
  if (totalItems <= 0 || pageSize <= 0) {
    return `Showing 0 ${itemLabel}`;
  }
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const clampedPage = clamp(Math.floor(page), 1, totalPages);
  const start = (clampedPage - 1) * pageSize + 1;
  const end = Math.min(clampedPage * pageSize, totalItems);
  return `Showing ${nf(start)} to ${nf(end)} of ${nf(totalItems)} ${itemLabel}`;
}
