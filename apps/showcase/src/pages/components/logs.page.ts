import { defineComponentPage } from "../../registry/types.js";
import LogsDocPage from "./LogsDocPage.vue";

export default defineComponentPage({
  slug: "logs",
  title: "Logs and DevOps",
  summary:
    "Always-dark streaming log viewer with level and search filtering, structured audit log table, and collapsible CI build output.",
  tier: 2,
  subpath: "/logs",
  category: "Logs and planning",
  icon: "terminal-2",
  order: 210,
  components: [
    { name: "Log viewer", anchor: "log-viewer" },
    { name: "Compact live log", anchor: "compact-live-log" },
    { name: "Audit log", anchor: "audit-log" },
    { name: "Build output", anchor: "build-output" },
  ],
  component: LogsDocPage,
});
