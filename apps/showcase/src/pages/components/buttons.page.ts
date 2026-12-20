import { defineComponentPage } from "../../registry/types.js";
import ButtonsDocPage from "./ButtonsDocPage.vue";

export default defineComponentPage({
  slug: "buttons",
  title: "Buttons and actions",
  summary:
    "Buttons, button groups, split buttons, clipboard copy buttons, and toolbars across Native Helpers and Vue Components.",
  tier: 1,
  category: "Actions",
  icon: "bolt",
  order: 10,
  components: [
    { name: "Button", anchor: "variants-and-sizes" },
    { name: "Button states and icon buttons", anchor: "states-counts-and-icon-only-buttons" },
    { name: "Button group and split button", anchor: "button-groups-and-split-buttons" },
    { name: "Copy button", anchor: "copy-buttons" },
    { name: "Toolbar", anchor: "toolbars" },
  ],
  component: ButtonsDocPage,
});
