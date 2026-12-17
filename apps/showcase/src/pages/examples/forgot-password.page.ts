import { defineExamplePage } from "../../registry/types.js";
import ForgotPasswordExamplePage from "./ForgotPasswordExamplePage.vue";

export default defineExamplePage({
  slug: "forgot-password",
  title: "Forgotten password",
  summary: "Password recovery request screen with busy submission state and confirmation alert.",
  category: "Sign in and account",
  order: 33,
  fullPage: true,
  component: ForgotPasswordExamplePage,
});
