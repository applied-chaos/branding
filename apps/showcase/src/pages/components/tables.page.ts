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
  components: [
    { name: "Table", anchor: "sortable-columns" },
    { name: "Row selection and bulk actions", anchor: "row-selection-and-bulk-actions" },
    { name: "Reorderable rows", anchor: "reorderable-rows" },
    { name: "Tables across cards", anchor: "tables-that-line-up-across-cards" },
    { name: "Long tables on phones", anchor: "long-tables-on-phones" },
    { name: "Linked rows", anchor: "linked-rows-compact-bordered-stack-and-empty-state" },
  ],
  component: TablesDocPage,
});
