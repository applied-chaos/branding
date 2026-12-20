import { defineComponentPage } from "../../registry/types.js";
import ListsStatsTimelineDocPage from "./ListsStatsTimelineDocPage.vue";

export default defineComponentPage({
  slug: "lists-stats-timeline",
  title: "Lists, description lists, stats, and timeline",
  summary:
    "Structured lists with linked and tall rows, two-column description lists, open Display 800 stat strips, and vertical activity timelines.",
  tier: 1,
  category: "Data display",
  icon: "list",
  order: 51,
  components: [
    { name: "List", anchor: "list-groups" },
    { name: "Description list", anchor: "description-lists" },
    { name: "Stats", anchor: "stats" },
    { name: "Timeline", anchor: "timeline" },
  ],
  component: ListsStatsTimelineDocPage,
});
