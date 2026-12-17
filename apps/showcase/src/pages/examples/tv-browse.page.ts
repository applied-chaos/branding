import { defineExamplePage } from "../../registry/types.js";
import TvBrowseExamplePage from "./TvBrowseExamplePage.vue";

export default defineExamplePage({
  slug: "tv-browse",
  title: "TV browse",
  summary:
    "Curated hero and shelves, 8-across Films poster grid with filter chips and A–Z rail, and full-screen item details.",
  category: "TV and Broadcast",
  order: 104,
  component: TvBrowseExamplePage,
});
