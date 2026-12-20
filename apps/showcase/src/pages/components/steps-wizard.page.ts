import { defineComponentPage } from "../../registry/types.js";
import StepsWizardDocPage from "./StepsWizardDocPage.vue";

export default defineComponentPage({
  slug: "steps-wizard",
  title: "Steps and wizard",
  summary:
    "Progress step indicators with rich description and action slots, plus multi-step wizards with grouped rails, icon markers, and live status announcements.",
  tier: 1,
  category: "Navigation",
  icon: "list-check",
  order: 62,
  components: [
    { name: "Steps", anchor: "steps" },
    { name: "Wizard rail", anchor: "wizard-rail-groups-and-icon-markers" },
    { name: "Wizard", anchor: "interactive-wizard" },
  ],
  component: StepsWizardDocPage,
});
