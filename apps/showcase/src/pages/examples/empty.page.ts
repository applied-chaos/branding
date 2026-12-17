import { defineExamplePage } from "../../registry/types.js";
import EmptyExamplePage from "./EmptyExamplePage.vue";

export default defineExamplePage({
  slug: "empty",
  title: "Empty project",
  summary: "First-run project state with zeroed KPIs, table empty state and setup onboarding CTA.",
  category: "Apps",
  order: 23,
  fullPage: true,
  component: EmptyExamplePage,
});
