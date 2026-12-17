import { defineComponentPage } from "../../registry/types.js";
import NotificationsCommandDocPage from "./NotificationsCommandDocPage.vue";

export default defineComponentPage({
  slug: "notifications-command",
  title: "Notifications and command palette",
  summary:
    "Popover notifications panel with unread counts and empty states, plus a 100% self-contained command palette with Ctrl/Cmd+K discovery.",
  tier: 1,
  category: "Menus",
  icon: "command",
  order: 41,
  component: NotificationsCommandDocPage,
});
