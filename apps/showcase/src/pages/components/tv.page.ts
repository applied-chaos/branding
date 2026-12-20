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
  component: TvReferencePage,
});
