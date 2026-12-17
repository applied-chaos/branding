import { defineComponentPage } from "../../registry/types.js";
import FormInputsDocPage from "./FormInputsDocPage.vue";

export default defineComponentPage({
  slug: "form-inputs",
  title: "Form fields and text inputs",
  summary:
    "Auto-wired AeField chrome, Input sizes and states, InputGroup addons and inset icons, Search, PasswordReveal, Textarea, and native Select.",
  tier: 1,
  category: "Forms",
  icon: "edit",
  order: 40,
  component: FormInputsDocPage,
});
