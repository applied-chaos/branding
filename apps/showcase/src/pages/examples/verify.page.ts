import { defineExamplePage } from "../../registry/types.js";
import VerifyExamplePage from "./VerifyExamplePage.vue";

export default defineExamplePage({
  slug: "verify",
  title: "Two-step code",
  summary: "Authenticator OTP verification screen with 6-digit input and resend timer.",
  category: "Sign in and account",
  order: 35,
  fullPage: true,
  component: VerifyExamplePage,
});
