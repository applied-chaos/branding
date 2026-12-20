import { defineComponentPage } from "../../registry/types.js";
import DensityDocPage from "./DensityDocPage.vue";

export default defineComponentPage({
  slug: "density",
  title: "Density",
  summary:
    "Opt-in compact density for app chrome: one data-density attribute (or AeAppShell density) sets prose and body text to the UI size.",
  tier: 1,
  category: "Layout and app shell",
  icon: "layout-dashboard",
  order: 61,
  components: [{ name: "Density", anchor: "standard-and-compact" }],
  component: DensityDocPage,
});
