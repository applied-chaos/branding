import { defineComponentPage } from "../../registry/types.js";
import TabsWayfindingDocPage from "./TabsWayfindingDocPage.vue";

export default defineComponentPage({
  slug: "tabs-wayfinding",
  title: "Tabs, breadcrumbs, pagination, and anchor nav",
  summary:
    "Horizontal and vertical tabs with roving focus and link mode, slash breadcrumbs, pagination, and sticky scroll-spy anchor navigation.",
  tier: 1,
  category: "Navigation",
  icon: "list",
  order: 61,
  components: [
    { name: "Tabs", anchor: "tabs-panel-and-link-modes" },
    { name: "Breadcrumb", anchor: "breadcrumb-collapsed-and-truncated" },
    { name: "Breadcrumb context", anchor: "breadcrumb-with-context" },
    { name: "Pagination", anchor: "pagination-default-and-compact" },
    { name: "Anchor nav", anchor: "anchor-nav-scroll-spy" },
  ],
  component: TabsWayfindingDocPage,
});
