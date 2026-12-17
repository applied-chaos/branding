import { defineComponentPage } from "../../registry/types.js";
import TracerDocPage from "./TracerDocPage.vue";

export default defineComponentPage({
  slug: "tracer",
  title: "Tracer",
  summary:
    "Reference parity component verifying Core Styles, Native Helpers init(), and Vue Components.",
  tier: 1,
  category: "Foundations",
  icon: "flask",
  order: 0,
  component: TracerDocPage,
});
