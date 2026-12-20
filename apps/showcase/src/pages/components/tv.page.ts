import { defineComponentPage } from "../../registry/types.js";
import TvReferencePage from "./TvReferencePage.vue";

export default defineComponentPage({
  slug: "tv",
  title: "TV (10-foot)",
  summary:
    "Always-dark 1920 × 1080 scaled stage, safe area, drifting waves, D-pad remote focus, cross bar and media shells.",
  tier: "specialist",
  category: "TV (10-foot)",
  icon: "device-tv",
  order: 100,
  components: [
    { name: "Start here", anchor: "tv-start" },
    { name: "Stage and safe area", anchor: "tv-stage" },
    { name: "Waves", anchor: "tv-waves" },
    { name: "Focus and controls", anchor: "tv-focus" },
    { name: "Cross bar", anchor: "tv-crossbar" },
    { name: "Shelves and drawer", anchor: "tv-single" },
    { name: "Poster grid and A–Z rail", anchor: "tv-grid" },
    { name: "TV music", anchor: "tv-music" },
    { name: "TV video", anchor: "tv-video" },
    { name: "TV sign-in", anchor: "tv-signin" },
  ],
  component: TvReferencePage,
});
