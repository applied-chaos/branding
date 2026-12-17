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
  component: ButtonsDocPage,
});
