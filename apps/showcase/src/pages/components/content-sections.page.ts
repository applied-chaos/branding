import { defineComponentPage } from "../../registry/types.js";
import ContentSectionsDocPage from "./ContentSectionsDocPage.vue";

export default defineComponentPage({
  slug: "content-sections",
  title: "Hero, bands, sections, footers, and ribbons",
  summary:
    "Always-dark Ink hero sections (waves, flat, split), closing CTA bands, sunken sections, compact and studio footers, and corner ribbons.",
  tier: 2,
  subpath: "/content",
  category: "Content and marketing",
  icon: "sparkles",
  order: 210,
  component: ContentSectionsDocPage,
});
