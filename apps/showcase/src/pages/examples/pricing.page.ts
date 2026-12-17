import { defineExamplePage } from "../../registry/types.js";
import PricingExamplePage from "./PricingExamplePage.vue";

export default defineExamplePage({
  slug: "pricing",
  title: "Pricing",
  summary: "Three-tier hosted lancache pricing page with featured plan and FAQ accordion.",
  category: "Marketing and error pages",
  order: 40,
  fullPage: true,
  component: PricingExamplePage,
});
