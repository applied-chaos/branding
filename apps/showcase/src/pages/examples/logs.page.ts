import { defineExamplePage } from "../../registry/types.js";
import LogsExamplePage from "./LogsExamplePage.vue";

export default defineExamplePage({
  slug: "logs",
  title: "Live logs",
  summary: "Streaming node log viewer with level filters, search highlighting and audit trail tab.",
  category: "Apps",
  order: 14,
  fullPage: true,
  component: LogsExamplePage,
});
