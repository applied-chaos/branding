import { defineComponentPage } from "../../registry/types.js";
import LoadingStatesDocPage from "./LoadingStatesDocPage.vue";

export default defineComponentPage({
  slug: "loading-states",
  title: "Spinners, waits, empty states, and skeletons",
  summary:
    "Indeterminate spinners, inline and block wait rows, zero-data empty states, and motion-safe skeleton placeholders.",
  tier: 1,
  category: "Feedback",
  icon: "hourglass",
  order: 32,
  component: LoadingStatesDocPage,
});
