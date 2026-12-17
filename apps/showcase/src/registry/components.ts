import type { ShowcaseComponentPage } from "./types.js";

const modules = import.meta.glob<{ default: ShowcaseComponentPage }>(
  "../pages/components/*.page.ts",
  { eager: true },
);

export const componentPages: readonly ShowcaseComponentPage[] = Object.values(modules)
  .map((mod) => mod.default)
  .sort((a, b) => a.tier - b.tier || a.order - b.order || a.title.localeCompare(b.title));

export function findComponentPage(slug: string): ShowcaseComponentPage | undefined {
  return componentPages.find((page) => page.slug === slug);
}
