import type { InjectionKey, Ref } from "vue";
import type { ComponentTier, ShowcaseComponentPage } from "./types.js";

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

/** One component: its own page, rendered from the family page that holds its demo. */
export interface ComponentDoc {
  slug: string;
  name: string;
  anchor: string;
  category: string;
  page: ShowcaseComponentPage;
}

export interface ComponentNavGroup {
  name: string;
  docs: ComponentDoc[];
}

/** Set by the Components page; DemoStage shows only the focused anchor, ComponentDocFrame titles the page with it. */
export const DOC_FOCUS_KEY: InjectionKey<Ref<ComponentDoc | undefined>> = Symbol("sc-doc-focus");

function categoryOf(name: string): string {
  return (COMPONENT_CATEGORIES as readonly string[]).includes(name) ? name : "Other";
}

/** A page with no `components` is one doc covering the whole page. */
export const componentDocs: readonly ComponentDoc[] = componentPages.flatMap((page) =>
  page.components?.length
    ? page.components.map((entry) => ({
        slug: toAnchor(entry.name),
        name: entry.name,
        anchor: entry.anchor,
        category: categoryOf(entry.category ?? page.category),
        page,
      }))
    : [
        {
          slug: page.slug,
          name: page.title,
          anchor: "",
          category: categoryOf(page.category),
          page,
        },
      ],
);

export function findComponentDoc(slug: string): ComponentDoc | undefined {
  return componentDocs.find((doc) => doc.slug === slug);
}

export function familyDocs(page: ShowcaseComponentPage): ComponentDoc[] {
  return componentDocs.filter((doc) => doc.page === page);
}

export function componentNavGroups(): ComponentNavGroup[] {
  return [...COMPONENT_CATEGORIES, "Other"]
    .map((name) => ({ name, docs: componentDocs.filter((doc) => doc.category === name) }))
    .filter((group) => group.docs.length > 0);
}

/**
 * Maps any components URL to a doc. `redirect` is true when the URL is an old family page
 * (`#/components/steps-wizard?section=interactive-wizard`) or an alias (`interactive-wizard`).
 */
export function resolveComponentRoute(
  slug: string,
  section: string | null,
): { doc: ComponentDoc; redirect: boolean } | undefined {
  const family = findComponentPage(slug);
  const inFamily = family ? familyDocs(family) : [];
  const bySection = section ? inFamily.find((doc) => doc.anchor === section) : undefined;
  if (bySection) return { doc: bySection, redirect: true };
  const direct = findComponentDoc(slug);
  if (direct) return { doc: direct, redirect: section !== null && direct.anchor !== "" };
  if (inFamily[0]) return { doc: inFamily[0], redirect: true };
  const key = toAnchor(slug);
  const alias = componentDocs.find((doc) => doc.anchor === key || doc.slug === key);
  return alias ? { doc: alias, redirect: true } : undefined;
}
