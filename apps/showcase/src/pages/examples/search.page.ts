import { defineExamplePage } from "../../registry/types.js";
import SearchExamplePage from "./SearchExamplePage.vue";

export default defineExamplePage({
  slug: "search",
  title: "Search results",
  summary:
    "Live cross-entity search with segmented type filter, grouped list cards and empty-state preview.",
  category: "Apps",
  order: 13,
  fullPage: true,
  component: SearchExamplePage,
});
