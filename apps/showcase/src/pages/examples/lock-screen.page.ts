import { defineExamplePage } from "../../registry/types.js";
import LockScreenExamplePage from "./LockScreenExamplePage.vue";

export default defineExamplePage({
  slug: "lock-screen",
  title: "Lock screen",
  summary: "Idle session unlock card with avatar identity and password reveal.",
  category: "Sign in and account",
  order: 36,
  fullPage: true,
  component: LockScreenExamplePage,
});
