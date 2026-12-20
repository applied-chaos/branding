import { defineComponentPage } from "../../registry/types.js";
import FormChoicesDocPage from "./FormChoicesDocPage.vue";

export default defineComponentPage({
  slug: "form-choices",
  title: "Choices, switches and range",
  summary:
    "Checkboxes with indeterminate check-all groups, radios, default and spread switches, choice cards, segmented controls, and range sliders.",
  tier: 1,
  category: "Forms and inputs",
  icon: "checkbox",
  order: 41,
  components: [
    { name: "Checkbox and radio", anchor: "checkboxes-check-all-tri-state-and-radios" },
    { name: "Switch", anchor: "switches-and-choice-cards" },
    { name: "Choice card", anchor: "switches-and-choice-cards" },
    { name: "Segmented control", anchor: "segmented-control-and-range-slider" },
    { name: "Range slider", anchor: "segmented-control-and-range-slider" },
  ],
  component: FormChoicesDocPage,
});
