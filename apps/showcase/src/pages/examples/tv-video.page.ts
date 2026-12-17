import { defineExamplePage } from "../../registry/types.js";
import TvVideoExamplePage from "./TvVideoExamplePage.vue";

export default defineExamplePage({
  slug: "tv-video",
  title: "TV video",
  summary:
    "Full-bleed player with fading OSD controls, scrubbing preview, subtitles and audio drawer, and up-next credits card.",
  category: "TV and Broadcast",
  order: 103,
  component: TvVideoExamplePage,
});
