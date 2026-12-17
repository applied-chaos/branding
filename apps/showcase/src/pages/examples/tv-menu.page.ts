import { defineExamplePage } from "../../registry/types.js";
import TvMenuExamplePage from "./TvMenuExamplePage.vue";

export default defineExamplePage({
  slug: "tv-menu",
  title: "TV menu",
  summary:
    "Cross bar shell with artwork preview plus single-purpose shell with shelves and options drawer.",
  category: "TV and Broadcast",
  order: 100,
  component: TvMenuExamplePage,
});
