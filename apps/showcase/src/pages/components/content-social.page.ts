import { defineComponentPage } from "../../registry/types.js";
import ContentSocialDocPage from "./ContentSocialDocPage.vue";

export default defineComponentPage({
  slug: "content-social",
  title: "Profiles, chat, comments, reactions, and QR codes",
  summary:
    "Profile headers with flat Ink covers, interactive chat threads with Enter/Shift+Enter composers, nested comments with reaction toggles, and zero-dependency SVG QR codes.",
  tier: 2,
  subpath: "/content",
  category: "Content and media",
  icon: "message-circle",
  order: 230,
  components: [
    { name: "Profile header", anchor: "profile-header-with-cover-and-plain" },
    { name: "Chat", anchor: "chat-thread-and-interactive-composer" },
    { name: "Comments and reactions", anchor: "comments-and-interactive-reactions" },
    { name: "QR code", anchor: "qr-code-pure-typescript-svg-generator" },
  ],
  component: ContentSocialDocPage,
});
