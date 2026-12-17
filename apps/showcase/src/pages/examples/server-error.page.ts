import { defineExamplePage } from "../../registry/types.js";
import ServerErrorExamplePage from "./ServerErrorExamplePage.vue";

export default defineExamplePage({
  slug: "server-error",
  title: "Server error (500)",
  summary: "Standalone 500 error screen with copyable incident reference and retry action.",
  category: "Marketing and error pages",
  order: 42,
  fullPage: true,
  component: ServerErrorExamplePage,
});
