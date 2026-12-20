import { defineComponentPage } from "../../registry/types.js";
import SurfacesDocPage from "./SurfacesDocPage.vue";

export default defineComponentPage({
  slug: "surfaces",
  title: "Cards, dividers, and accordions",
  summary:
    "Flat 1px-bordered cards (standard, flush, toned, linkable), plain and labelled dividers, and native details accordions.",
  tier: 1,
  category: "Layout and app shell",
  icon: "layout-grid",
  order: 30,
  components: [
    { name: "Card", anchor: "cards-standard-and-linkable" },
    { name: "Toned card", anchor: "toned-cards" },
    { name: "Divider", anchor: "dividers" },
    { name: "Accordion", anchor: "accordions" },
  ],
  component: SurfacesDocPage,
});
