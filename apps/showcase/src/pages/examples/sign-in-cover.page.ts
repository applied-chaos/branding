import { defineExamplePage } from "../../registry/types.js";
import SignInCoverExamplePage from "./SignInCoverExamplePage.vue";

export default defineExamplePage({
  slug: "sign-in-cover",
  title: "Sign in, cover",
  summary: "Split-screen cover sign-in pairing the dark hero wave panel with an open auth form.",
  category: "Sign in and account",
  order: 31,
  fullPage: true,
  component: SignInCoverExamplePage,
});
