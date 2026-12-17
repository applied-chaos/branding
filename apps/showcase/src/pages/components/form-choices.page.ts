import { defineComponentPage } from "../../registry/types.js";
import FormChoicesDocPage from "./FormChoicesDocPage.vue";

export default defineComponentPage({
  slug: "form-choices",
  title: "Choices, switches and range",
  summary:
    "Checkboxes with indeterminate check-all groups, radios, default and spread switches, choice cards, segmented controls, and range sliders.",
  tier: 1,
  category: "Forms",
  icon: "checkbox",
  order: 41,
  component: FormChoicesDocPage,
});
