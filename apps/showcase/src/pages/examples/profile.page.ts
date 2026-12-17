import { defineExamplePage } from "../../registry/types.js";
import ProfileExamplePage from "./ProfileExamplePage.vue";

export default defineExamplePage({
  slug: "profile",
  title: "Profile",
  summary:
    "Account profile with header, copyable link, activity timeline, projects list and profile settings.",
  category: "Apps",
  order: 12,
  fullPage: true,
  component: ProfileExamplePage,
});
