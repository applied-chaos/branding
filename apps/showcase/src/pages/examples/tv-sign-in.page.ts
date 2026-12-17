import { defineExamplePage } from "../../registry/types.js";
import TvSignInExamplePage from "./TvSignInExamplePage.vue";

export default defineExamplePage({
  slug: "tv-sign-in",
  title: "TV sign in",
  summary:
    "OAuth 2.0 RFC 8628 device authorisation with code, QR tile and approved, expired, denied and offline outcomes.",
  category: "TV and Broadcast",
  order: 101,
  component: TvSignInExamplePage,
});
