import { defineComponentPage } from "../../registry/types.js";
import FormInputsDocPage from "./FormInputsDocPage.vue";

export default defineComponentPage({
  slug: "form-inputs",
  title: "Form fields and text inputs",
  summary:
    "Auto-wired AeField chrome, Input sizes and states, InputGroup addons and inset icons, Search, PasswordReveal, Textarea, and native Select.",
  tier: 1,
  category: "Forms and inputs",
  icon: "edit",
  order: 40,
  components: [
    { name: "Field and text input", anchor: "field-chrome-sizes-validation-and-counters" },
    { name: "Input group", anchor: "input-groups-inset-icons-and-inline-actions" },
    { name: "Search input", anchor: "search-and-password-reveal" },
    { name: "Password reveal", anchor: "search-and-password-reveal" },
    { name: "Textarea", anchor: "auto-growing-textarea-and-native-select" },
    { name: "Select", anchor: "auto-growing-textarea-and-native-select" },
  ],
  component: FormInputsDocPage,
});
