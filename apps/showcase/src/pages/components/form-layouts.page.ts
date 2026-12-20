import { defineComponentPage } from "../../registry/types.js";
import FormLayoutsDocPage from "./FormLayoutsDocPage.vue";

export default defineComponentPage({
  slug: "form-layouts",
  title: "Form layouts and save bar",
  summary:
    "Fieldset variants, multi-column FormGrid, open FormSection layouts, FormActions bars, and dirty-tracked SaveBar with discard and commit.",
  tier: 1,
  category: "Forms and inputs",
  icon: "layout-grid",
  order: 42,
  components: [
    { name: "Fieldset and form grid", anchor: "fieldset-formgrid-formsection-and-formactions" },
    { name: "Save bar", anchor: "save-bar-with-live-dirty-tracking" },
  ],
  component: FormLayoutsDocPage,
});
