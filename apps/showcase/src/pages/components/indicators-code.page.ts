import { defineComponentPage } from "../../registry/types.js";
import IndicatorsCodeDocPage from "./IndicatorsCodeDocPage.vue";

export default defineComponentPage({
  slug: "indicators-code",
  title: "Status, progress, meters, gauges, and code blocks",
  summary:
    "Flat status dots, pill progress bars, optimum-aware meters, circular SVG gauges, and Red Hat Mono code blocks with copy buttons.",
  tier: 1,
  category: "Feedback and status",
  icon: "activity",
  order: 33,
  components: [
    { name: "Status indicator", anchor: "status-indicators" },
    { name: "Progress bar and meter", anchor: "progress-bars-and-meters" },
    { name: "Gauge", anchor: "gauges" },
    { name: "Code block and terminal", anchor: "code-blocks", category: "Content and media" },
  ],
  component: IndicatorsCodeDocPage,
});
