import { defineComponentPage } from "../../registry/types.js";
import FormLayoutsDocPage from "./FormLayoutsDocPage.vue";

export default defineComponentPage({
  slug: "form-layouts",
  title: "Form layouts and save bar",
  summary:
    "Fieldset variants, multi-column FormGrid, open FormSection layouts, FormActions bars, and dirty-tracked SaveBar with discard and commit.",
  tier: 1,
  category: "Forms",
  icon: "layout-grid",
  order: 42,
  component: FormLayoutsDocPage,
});
