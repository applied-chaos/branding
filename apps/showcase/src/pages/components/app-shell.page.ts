import { defineComponentPage } from "../../registry/types.js";
import AppShellDocPage from "./AppShellDocPage.vue";

export default defineComponentPage({
  slug: "app-shell",
  title: "App shell, navbar, sidebar, and skip link",
  summary:
    "Application frames with collapsible 72px rail, light and ink navbars, secondary subnavs, sidebars, and skip links.",
  tier: 1,
  category: "Navigation",
  icon: "layout-sidebar",
  order: 60,
  component: AppShellDocPage,
});
