import { defineExamplePage } from "../../registry/types.js";
import MusicExamplePage from "./MusicExamplePage.vue";

export default defineExamplePage({
  slug: "music",
  title: "Music queue",
  summary:
    "Shared event music queue with interactive vote counts, now-playing media card and track request form.",
  category: "Apps",
  order: 20,
  fullPage: true,
  component: MusicExamplePage,
});
