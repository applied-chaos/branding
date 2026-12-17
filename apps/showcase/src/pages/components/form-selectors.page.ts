import { defineComponentPage } from "../../registry/types.js";
import FormSelectorsDocPage from "./FormSelectorsDocPage.vue";

export default defineComponentPage({
  slug: "form-selectors",
  title: "Combobox, filter select and tags",
  summary:
    "Searchable single and multi Combobox, grouped multi-select FilterSelect with full Native Helpers parity, and limit-validated TagsInput.",
  tier: 1,
  category: "Forms",
  icon: "filter",
  order: 44,
  component: FormSelectorsDocPage,
});
