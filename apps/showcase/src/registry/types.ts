import type { AeIconName } from "@applied-entropy/core";
import type { Component } from "vue";

export type Tier2Subpath = "/charts" | "/diagram" | "/logs" | "/media" | "/planning" | "/content";

export type ComponentTier = 1 | 2 | "specialist";

/** A component on a page: `anchor` is its DemoStage title slugified; `category` overrides the page's in the sidebar. */
export interface ShowcaseComponentEntry {
  name: string;
  anchor: string;
  category?: string;
}

export interface ShowcaseComponentPage {
  slug: string;
  title: string;
  summary: string;
  tier: ComponentTier;
  subpath?: Tier2Subpath;
  category: string;
  icon: AeIconName;
  order: number;
  components?: readonly ShowcaseComponentEntry[];
  component: Component;
}

export type ExampleCategory =
  "Apps" | "Sign in and account" | "Marketing and error pages" | "TV and Broadcast";

export interface ShowcaseExamplePage {
  slug: string;
  title: string;
  summary: string;
  category: ExampleCategory;
  order: number;
  fullPage?: boolean;
  component: Component;
}

export function defineComponentPage(page: ShowcaseComponentPage): ShowcaseComponentPage {
  return page;
}

export function defineExamplePage(page: ShowcaseExamplePage): ShowcaseExamplePage {
  return page;
}
