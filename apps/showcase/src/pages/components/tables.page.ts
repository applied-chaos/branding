import { defineComponentPage } from "../../registry/types.js";
import TablesDocPage from "./TablesDocPage.vue";

export default defineComponentPage({
  slug: "tables",
  title: "Tables",
  summary:
    "Flat data tables with Panel Sunken headers, tabular numerals, stretched row links, sortable columns, bulk row selection, sticky headers, and responsive stacking.",
  tier: 1,
  category: "Data display",
  icon: "layout-grid",
  order: 50,
  component: TablesDocPage,
});
