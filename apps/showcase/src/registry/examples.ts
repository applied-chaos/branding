import type { ShowcaseExamplePage } from "./types.js";

const modules = import.meta.glob<{ default: ShowcaseExamplePage }>("../pages/examples/*.page.ts", {
  eager: true,
});

export const examplePages: readonly ShowcaseExamplePage[] = Object.values(modules)
  .map((mod) => mod.default)
  .sort((a, b) => a.order - b.order || a.title.localeCompare(b.title));

export function findExamplePage(slug: string): ShowcaseExamplePage | undefined {
  return examplePages.find((page) => page.slug === slug);
}
