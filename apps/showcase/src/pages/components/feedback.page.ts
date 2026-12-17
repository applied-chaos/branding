import { defineComponentPage } from "../../registry/types.js";
import FeedbackDocPage from "./FeedbackDocPage.vue";

export default defineComponentPage({
  slug: "feedback",
  title: "Alerts and banners",
  summary:
    "Inline status alerts with tone icons, action slots, and dismiss behaviour, plus full-width site banners.",
  tier: 1,
  category: "Feedback",
  icon: "alert-circle",
  order: 31,
  component: FeedbackDocPage,
});
