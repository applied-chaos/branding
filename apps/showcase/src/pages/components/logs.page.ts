import { defineComponentPage } from "../../registry/types.js";
import LogsDocPage from "./LogsDocPage.vue";

export default defineComponentPage({
  slug: "logs",
  title: "Logs and DevOps",
  summary:
    "Always-dark streaming log viewer with level and search filtering, structured audit log table, and collapsible CI build output.",
  tier: 2,
  subpath: "/logs",
  category: "Logs and DevOps",
  icon: "terminal-2",
  order: 210,
  component: LogsDocPage,
});
