import { defineComponentPage } from "../../registry/types.js";
import NotificationsCommandDocPage from "./NotificationsCommandDocPage.vue";

export default defineComponentPage({
  slug: "notifications-command",
  title: "Notifications and command palette",
  summary:
    "Popover notifications panel with unread counts and empty states, plus a 100% self-contained command palette with Ctrl/Cmd+K discovery.",
  tier: 1,
  category: "Overlays",
  icon: "command",
  order: 41,
  components: [
    { name: "Notifications", anchor: "notifications", category: "Feedback and status" },
    { name: "Command palette", anchor: "command-palette", category: "Navigation" },
  ],
  component: NotificationsCommandDocPage,
});
