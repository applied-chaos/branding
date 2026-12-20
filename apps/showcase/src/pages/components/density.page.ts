import { defineComponentPage } from "../../registry/types.js";
import DensityDocPage from "./DensityDocPage.vue";

export default defineComponentPage({
  slug: "density",
  title: "Density",
  summary:
    "Opt-in compact density for dense operator screens: one data-density attribute (or AeAppShell density) tightens app type, controls, table rows and spacing.",
  tier: 1,
  category: "Navigation",
  icon: "layout-dashboard",
  order: 61,
  component: DensityDocPage,
});
