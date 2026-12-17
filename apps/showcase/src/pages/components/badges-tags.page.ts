import { defineComponentPage } from "../../registry/types.js";
import BadgesTagsDocPage from "./BadgesTagsDocPage.vue";

export default defineComponentPage({
  slug: "badges-tags",
  title: "Badges and tags",
  summary:
    "Status badges (tones, outline, dots, caps, counts) and interactive static, link, removable, and selectable tags.",
  tier: 1,
  category: "Status",
  icon: "tag",
  order: 20,
  component: BadgesTagsDocPage,
});
