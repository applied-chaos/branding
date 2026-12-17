import { defineExamplePage } from "../../registry/types.js";
import SignInExamplePage from "./SignInExamplePage.vue";

export default defineExamplePage({
  slug: "sign-in",
  title: "Sign in",
  summary: "Centred authentication card with password reveal, error preview and SSO divider.",
  category: "Sign in and account",
  order: 30,
  fullPage: true,
  component: SignInExamplePage,
});
