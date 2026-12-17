import { defineExamplePage } from "../../registry/types.js";
import DashboardExamplePage from "./DashboardExamplePage.vue";

export default defineExamplePage({
  slug: "dashboard",
  title: "Dashboard",
  summary:
    "LAN cache overview with ink sidebar, collapsible rail, KPI stats, sortable nodes table, activity timeline and command palette.",
  category: "Apps",
  order: 10,
  fullPage: true,
  component: DashboardExamplePage,
});
