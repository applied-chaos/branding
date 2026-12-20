import { defineComponentPage } from "../../registry/types.js";
import AvatarsDocPage from "./AvatarsDocPage.vue";

export default defineComponentPage({
  slug: "avatars",
  title: "Avatars and stacks",
  summary:
    "Circular person and project avatars with initials fallback, status dots, and overlapping avatar stacks.",
  tier: 1,
  category: "Data display",
  icon: "users",
  order: 21,
  components: [
    { name: "Avatar", anchor: "sizes-initials-images-and-status" },
    { name: "Avatar stack", anchor: "avatar-stacks" },
  ],
  component: AvatarsDocPage,
});
