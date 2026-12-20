import { defineComponentPage } from "../../registry/types.js";
import CellmapDocPage from "./CellmapDocPage.vue";

export default defineComponentPage({
  slug: "cellmap",
  title: "Cellmap",
  summary:
    "A compact grid of square cells coloured by category or fill level: address maps, Host slots, storage extents. Legend counts, shared tooltip, legend and row highlight.",
  tier: 1,
  category: "Charts and diagrams",
  icon: "layout-grid",
  order: 62,
  components: [
    { name: "Cellmap", anchor: "address-map-24" },
    { name: "Cellmap block summary", anchor: "block-summary-16" },
  ],
  component: CellmapDocPage,
});
