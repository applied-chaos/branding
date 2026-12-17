import { defineExamplePage } from "../../registry/types.js";
import StatusExamplePage from "./StatusExamplePage.vue";

export default defineExamplePage({
  slug: "status",
  title: "Status page",
  summary:
    "Service status dashboard with scenario switcher, 90-day uptime bars, incident timelines, drawer details and subscribe modal.",
  category: "Apps",
  order: 21,
  fullPage: true,
  component: StatusExamplePage,
});
