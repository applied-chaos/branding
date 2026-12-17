import { defineExamplePage } from "../../registry/types.js";
import SignUpExamplePage from "./SignUpExamplePage.vue";

export default defineExamplePage({
  slug: "sign-up",
  title: "Sign up",
  summary: "Account creation form with live password strength meter and terms consent.",
  category: "Sign in and account",
  order: 32,
  fullPage: true,
  component: SignUpExamplePage,
});
