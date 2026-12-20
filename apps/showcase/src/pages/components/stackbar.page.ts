import { defineComponentPage } from "../../registry/types.js";
import StackbarDocPage from "./StackbarDocPage.vue";

export default defineComponentPage({
  slug: "stackbar",
  title: "Stackbar",
  summary:
    "Horizontal stacked bars: shares by weight, or use against a capacity with the free remainder as track and an over-capacity tick. Keyed segments link highlight and one tooltip across bars.",
  tier: 2,
  subpath: "/charts",
  category: "Charts and diagrams",
  icon: "chart-bar",
  order: 61,
  components: [
    { name: "Stackbar", anchor: "cluster-capacity" },
    { name: "Stackbar by weight", anchor: "by-weight" },
  ],
  component: StackbarDocPage,
});
