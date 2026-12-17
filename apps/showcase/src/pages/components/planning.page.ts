import { defineComponentPage } from "../../registry/types.js";
import PlanningDocPage from "./PlanningDocPage.vue";

export default defineComponentPage({
  slug: "planning",
  title: "Planning",
  summary:
    "Month and week calendar, accessible drag-and-drop Kanban board, hierarchical grouped task list, and percentage-laid-out Gantt timeline on the /planning subpath.",
  tier: 2,
  subpath: "/planning",
  category: "Planning",
  icon: "calendar",
  order: 230,
  component: PlanningDocPage,
});
