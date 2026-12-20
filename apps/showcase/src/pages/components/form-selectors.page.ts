import { defineComponentPage } from "../../registry/types.js";
import FormSelectorsDocPage from "./FormSelectorsDocPage.vue";

export default defineComponentPage({
  slug: "form-selectors",
  title: "Combobox, filter select and tags",
  summary:
    "Searchable single and multi Combobox, grouped multi-select FilterSelect with full Native Helpers parity, and limit-validated TagsInput.",
  tier: 1,
  category: "Forms and inputs",
  icon: "filter",
  order: 44,
  components: [
    { name: "Combobox", anchor: "combobox-single-and-multi" },
    { name: "Combobox with groups", anchor: "combobox-grouped-options" },
    { name: "Filter select", anchor: "filterselect-grouped-multi-select-parity" },
    { name: "Tags input", anchor: "tagsinput" },
  ],
  component: FormSelectorsDocPage,
});
