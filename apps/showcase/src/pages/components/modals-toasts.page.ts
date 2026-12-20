import { defineComponentPage } from "../../registry/types.js";
import ModalsToastsDocPage from "./ModalsToastsDocPage.vue";

export default defineComponentPage({
  slug: "modals-toasts",
  title: "Modals, drawers, toasts, and confirm",
  summary:
    "Native dialog modals and slide-over drawers, top-layer manual-popover toasts above modals, and unified promise-based confirm dialogs.",
  tier: 1,
  category: "Overlays",
  icon: "files",
  order: 31,
  components: [
    { name: "Modal", anchor: "modal" },
    { name: "Drawer", anchor: "drawer" },
    { name: "Toast", anchor: "toasts", category: "Feedback and status" },
    { name: "Confirm dialog", anchor: "unified-confirm" },
  ],
  component: ModalsToastsDocPage,
});
