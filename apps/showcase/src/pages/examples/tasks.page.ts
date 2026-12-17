import { defineExamplePage } from "../../registry/types.js";
import TasksExamplePage from "./TasksExamplePage.vue";

export default defineExamplePage({
  slug: "tasks",
  title: "Tasks board",
  summary:
    "Event setup planner combining Kanban board, checkable task list, new-task modal and empty-state preview.",
  category: "Apps",
  order: 15,
  fullPage: true,
  component: TasksExamplePage,
});
