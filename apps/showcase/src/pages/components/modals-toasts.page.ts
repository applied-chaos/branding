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
  component: ModalsToastsDocPage,
});
