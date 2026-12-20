import { defineComponentPage } from "../../registry/types.js";
import CellmapDocPage from "./CellmapDocPage.vue";

export default defineComponentPage({
  slug: "cellmap",
  title: "Cellmap",
  summary:
    "A compact grid of square cells coloured by category or fill level: address maps, Host slots, storage extents. Legend counts, shared tooltip, legend and row highlight.",
  tier: 1,
  category: "Data visualisation",
  icon: "layout-grid",
  order: 62,
  component: CellmapDocPage,
});
