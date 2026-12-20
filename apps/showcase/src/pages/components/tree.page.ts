import { defineComponentPage } from "../../registry/types.js";
import TreeDocPage from "./TreeDocPage.vue";

export default defineComponentPage({
  slug: "tree",
  title: "File tree",
  summary:
    "Nested folders and files with WAI-ARIA keyboard navigation, aria-current selection, and F2 or double-click inline rename across Native Helpers and Vue.",
  tier: 1,
  category: "Data display",
  icon: "folders",
  order: 52,
  components: [{ name: "File tree", anchor: "interactive-project-tree" }],
  component: TreeDocPage,
});
