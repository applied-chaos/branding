import { defineComponentPage } from "../../registry/types.js";
import ChartsDocPage from "./ChartsDocPage.vue";

export default defineComponentPage({
  slug: "charts",
  title: "Charts",
  summary:
    "SVG and CSS charts on the /charts Tier 2 subpath: line, area, multi-series, confidence bands, gaps, sparklines, bars, bar lists, donuts, heat maps, tooltips, and accessible table disclosures.",
  tier: 2,
  subpath: "/charts",
  category: "Data visualisation",
  icon: "chart-bar",
  order: 60,
  component: ChartsDocPage,
});
