import { defineComponentPage } from "../../registry/types.js";
import AppShellDocPage from "./AppShellDocPage.vue";

export default defineComponentPage({
  slug: "app-shell",
  title: "App shell, navbar, sidebar, and skip link",
  summary:
    "Application frames with collapsible 72px rail, light and ink navbars, secondary subnavs, sidebars, and skip links.",
  tier: 1,
  category: "Layout and app shell",
  icon: "layout-sidebar",
  order: 60,
  components: [
    { name: "Navbar and subnav", anchor: "navbar-and-subnav" },
    { name: "Sidebar and rail", anchor: "sidebar-and-standalone-rail" },
    { name: "App shell", anchor: "app-shell-with-collapsible-rail" },
    { name: "Skip link", anchor: "skip-link" },
  ],
  component: AppShellDocPage,
});
