import { defineComponentPage } from "../../registry/types.js";
import OverlaysDocPage from "./OverlaysDocPage.vue";

export default defineComponentPage({
  slug: "overlays",
  title: "Popovers and tooltips",
  summary:
    "Anchored popovers with native CSS Anchor Positioning and Headless Core fallback, plus non-trapping hover and focus tooltips.",
  tier: 1,
  category: "Overlays",
  icon: "message-circle",
  order: 30,
  components: [
    { name: "Popover", anchor: "popover" },
    { name: "Tooltip", anchor: "tooltip" },
  ],
  component: OverlaysDocPage,
});
