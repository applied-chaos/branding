import { defineExamplePage } from "../../registry/types.js";
import OnboardingExamplePage from "./OnboardingExamplePage.vue";

export default defineExamplePage({
  slug: "onboarding",
  title: "Onboarding wizard",
  summary:
    "Five-step full-page node setup wizard with per-step validation, editable review summary and completion screen.",
  category: "Apps",
  order: 24,
  fullPage: true,
  component: OnboardingExamplePage,
});
