import { defineComponentPage } from "../../registry/types.js";
import FormPickersDocPage from "./FormPickersDocPage.vue";

export default defineComponentPage({
  slug: "form-pickers",
  title: "Steppers, colour and date pickers",
  summary:
    "Normalised-size Stepper, bi-directional ColorInput, and Headless Core DatePicker in single, range, popover, and inline variants.",
  tier: 1,
  category: "Forms",
  icon: "calendar",
  order: 43,
  component: FormPickersDocPage,
});
