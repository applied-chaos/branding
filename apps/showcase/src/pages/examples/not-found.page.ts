import { defineExamplePage } from "../../registry/types.js";
import NotFoundExamplePage from "./NotFoundExamplePage.vue";

export default defineExamplePage({
  slug: "not-found",
  title: "Not found (404)",
  summary: "Standalone 404 error screen with flask mark, docs search and recovery links.",
  category: "Marketing and error pages",
  order: 41,
  fullPage: true,
  component: NotFoundExamplePage,
});
