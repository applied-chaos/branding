import { defineExamplePage } from "../../registry/types.js";
import ResetPasswordExamplePage from "./ResetPasswordExamplePage.vue";

export default defineExamplePage({
  slug: "reset-password",
  title: "Reset password",
  summary: "New password entry and confirmation flow with mismatch validation.",
  category: "Sign in and account",
  order: 34,
  fullPage: true,
  component: ResetPasswordExamplePage,
});
