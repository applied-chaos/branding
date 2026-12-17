import { defineComponentPage } from "../../registry/types.js";
import SurfacesDocPage from "./SurfacesDocPage.vue";

export default defineComponentPage({
  slug: "surfaces",
  title: "Cards, dividers, and accordions",
  summary:
    "Flat 1px-bordered cards (standard, flush, toned, linkable), plain and labelled dividers, and native details accordions.",
  tier: 1,
  category: "Surfaces",
  icon: "layout-grid",
  order: 30,
  component: SurfacesDocPage,
});
