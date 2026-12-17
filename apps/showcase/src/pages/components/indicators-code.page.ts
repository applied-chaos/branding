import { defineComponentPage } from "../../registry/types.js";
import IndicatorsCodeDocPage from "./IndicatorsCodeDocPage.vue";

export default defineComponentPage({
  slug: "indicators-code",
  title: "Status, progress, meters, gauges, and code blocks",
  summary:
    "Flat status dots, pill progress bars, optimum-aware meters, circular SVG gauges, and Red Hat Mono code blocks with copy buttons.",
  tier: 1,
  category: "Indicators",
  icon: "activity",
  order: 33,
  component: IndicatorsCodeDocPage,
});
