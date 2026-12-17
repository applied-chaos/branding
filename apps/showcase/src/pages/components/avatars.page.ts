import { defineComponentPage } from "../../registry/types.js";
import AvatarsDocPage from "./AvatarsDocPage.vue";

export default defineComponentPage({
  slug: "avatars",
  title: "Avatars and stacks",
  summary:
    "Circular person and project avatars with initials fallback, status dots, and overlapping avatar stacks.",
  tier: 1,
  category: "Status",
  icon: "users",
  order: 21,
  component: AvatarsDocPage,
});
