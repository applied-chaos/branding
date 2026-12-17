import { defineExamplePage } from "../../registry/types.js";
import TvMusicExamplePage from "./TvMusicExamplePage.vue";

export default defineExamplePage({
  slug: "tv-music",
  title: "TV music",
  summary:
    "Now playing with cover art, seek bar, transport controls, party queue and ambient idle state.",
  category: "TV and Broadcast",
  order: 102,
  component: TvMusicExamplePage,
});
