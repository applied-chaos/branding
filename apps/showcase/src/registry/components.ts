import type { ComponentTier, ShowcaseComponentEntry, ShowcaseComponentPage } from "./types.js";

const modules = import.meta.glob<{ default: ShowcaseComponentPage }>(
  "../pages/components/*.page.ts",
  { eager: true },
);

/** Sidebar order. A page whose category is not listed falls into "Other" at the end. */
export const COMPONENT_CATEGORIES = [
  "Actions",
  "Layout and app shell",
  "Navigation",
  "Forms and inputs",
  "Data display",
  "Feedback and status",
  "Overlays",
  "Charts and diagrams",
  "Content and media",
  "Logs and planning",
  "TV (10-foot)",
] as const;

function tierRank(tier: ComponentTier): number {
  return tier === "specialist" ? 3 : tier;
}

export const componentPages: readonly ShowcaseComponentPage[] = Object.values(modules)
  .map((mod) => mod.default)
  .sort(
    (a, b) =>
      tierRank(a.tier) - tierRank(b.tier) || a.order - b.order || a.title.localeCompare(b.title),
  );

export function toAnchor(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function findComponentPage(slug: string): ShowcaseComponentPage | undefined {
  return componentPages.find((page) => page.slug === slug);
}

export interface ComponentNavItem {
  page: ShowcaseComponentPage;
  entry: ShowcaseComponentEntry;
}

export interface ComponentNavGroup {
  name: string;
  items: ComponentNavItem[];
}

/** Entries for a page, falling back to the page itself when it lists none. */
export function pageEntries(page: ShowcaseComponentPage): readonly ShowcaseComponentEntry[] {
  return page.components?.length ? page.components : [{ name: page.title, anchor: "" }];
}

function categoryOf(name: string): string {
  return (COMPONENT_CATEGORIES as readonly string[]).includes(name) ? name : "Other";
}

/** Sidebar groups: every component entry under its category, in page order. */
export function componentNavGroups(
  pages: readonly ShowcaseComponentPage[] = componentPages,
): ComponentNavGroup[] {
  const groups = new Map<string, ComponentNavItem[]>(
    [...COMPONENT_CATEGORIES, "Other"].map((name) => [name, []]),
  );
  for (const page of pages) {
    for (const entry of pageEntries(page)) {
      groups.get(categoryOf(entry.category ?? page.category))!.push({ page, entry });
    }
  }
  return [...groups]
    .filter(([, items]) => items.length > 0)
    .map(([name, items]) => ({ name, items }));
}

/** Resolves `#/components/<alias>` (e.g. "wizard", "code-block") to the page and anchor holding it. */
export function findComponentAlias(alias: string): ComponentNavItem | undefined {
  const key = toAnchor(alias);
  for (const page of componentPages) {
    for (const entry of page.components ?? []) {
      if (toAnchor(entry.name) === key || entry.anchor === key) {
        return { page, entry };
      }
    }
  }
  return undefined;
}
