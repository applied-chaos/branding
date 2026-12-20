import { defineComponentPage } from "../../registry/types.js";
import MenusDocPage from "./MenusDocPage.vue";

export default defineComponentPage({
  slug: "menus",
  title: "Menus and context menus",
  summary:
    "Popover action menus with roving focus, type-ahead, checkable items, account menus, and viewport-clamped context menus.",
  tier: 1,
  category: "Overlays",
  icon: "dots",
  order: 40,
  components: [
    { name: "Dropdown menu", anchor: "dropdown-and-checkable-menus" },
    { name: "User menu", anchor: "user-menu" },
    { name: "Context menu", anchor: "context-menu" },
  ],
  component: MenusDocPage,
});
