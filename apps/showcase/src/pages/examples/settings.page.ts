import { defineExamplePage } from "../../registry/types.js";
import SettingsExamplePage from "./SettingsExamplePage.vue";

export default defineExamplePage({
  slug: "settings",
  title: "Settings",
  summary:
    "Narrow tabbed settings form with dirty save bar, sliders, choice cards, API keys table and destructive confirmation modal.",
  category: "Apps",
  order: 11,
  fullPage: true,
  component: SettingsExamplePage,
});
