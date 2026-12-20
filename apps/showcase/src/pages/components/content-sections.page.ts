import { defineComponentPage } from "../../registry/types.js";
import ContentSectionsDocPage from "./ContentSectionsDocPage.vue";

export default defineComponentPage({
  slug: "content-sections",
  title: "Hero, bands, sections, footers, and ribbons",
  summary:
    "Always-dark Ink hero sections (waves, flat, split), closing CTA bands, sunken sections, compact and studio footers, and corner ribbons.",
  tier: 2,
  subpath: "/content",
  category: "Content and media",
  icon: "sparkles",
  order: 210,
  components: [
    { name: "Hero", anchor: "hero-default-flat-and-split" },
    { name: "Section and CTA band", anchor: "sections-and-ink-cta-bands" },
    { name: "Footer", anchor: "footers-compact-studio-and-ink" },
    { name: "Ribbon", anchor: "ribbons" },
  ],
  component: ContentSectionsDocPage,
});
