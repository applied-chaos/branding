import { defineComponentPage } from "../../registry/types.js";
import ChartsDocPage from "./ChartsDocPage.vue";

export default defineComponentPage({
  slug: "charts",
  title: "Charts",
  summary:
    "SVG and CSS charts on the /charts Tier 2 subpath: line, area, multi-series, confidence bands, gaps, sparklines, bars, bar lists, donuts, heat maps, tooltips, and accessible table disclosures.",
  tier: 2,
  subpath: "/charts",
  category: "Charts and diagrams",
  icon: "chart-bar",
  order: 60,
  components: [
    { name: "Area and line chart", anchor: "area-and-line-with-table-disclosure" },
    { name: "Multi-series line", anchor: "multi-series-line" },
    { name: "Confidence band", anchor: "confidence-band-and-gap-shading" },
    { name: "Sparkline", anchor: "sparkline" },
    { name: "Bar chart", anchor: "bar-chart" },
    { name: "Grouped and stacked bars", anchor: "grouped-and-stacked-bars" },
    { name: "Bar list", anchor: "horizontal-bar-list" },
    { name: "Donut chart", anchor: "donut-chart" },
    { name: "Heat-map calendar", anchor: "heat-map-calendar" },
    { name: "Chart empty and loading", anchor: "empty-and-loading-states" },
  ],
  component: ChartsDocPage,
});
