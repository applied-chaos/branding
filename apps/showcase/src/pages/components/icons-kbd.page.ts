import { defineComponentPage } from "../../registry/types.js";
import IconsKbdDocPage from "./IconsKbdDocPage.vue";

export default defineComponentPage({
  slug: "icons-kbd",
  title: "Icons and keyboard combos",
  summary:
    "CSS-mask Tabler icons backed by AeIconName and accessible keycap shortcuts across Native Helpers and Vue Components.",
  tier: 1,
  category: "Actions",
  icon: "keyboard",
  order: 11,
  components: [
    { name: "Icon", anchor: "icons" },
    { name: "Keyboard shortcut", anchor: "keyboard-shortcuts" },
  ],
  component: IconsKbdDocPage,
});
