import { defineExamplePage } from "../../registry/types.js";
import ChatExamplePage from "./ChatExamplePage.vue";

export default defineExamplePage({
  slug: "chat",
  title: "Support inbox",
  summary:
    "Three-pane split support inbox with conversation list, live AeChat composer and customer details.",
  category: "Apps",
  order: 17,
  fullPage: true,
  component: ChatExamplePage,
});
