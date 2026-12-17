import { defineExamplePage } from "../../registry/types.js";
import MaintenanceExamplePage from "./MaintenanceExamplePage.vue";

export default defineExamplePage({
  slug: "maintenance",
  title: "Maintenance",
  summary: "Planned maintenance window page with schedule card and service status list.",
  category: "Marketing and error pages",
  order: 43,
  fullPage: true,
  component: MaintenanceExamplePage,
});
