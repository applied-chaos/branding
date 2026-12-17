import { defineExamplePage } from "../../registry/types.js";
import CalendarExamplePage from "./CalendarExamplePage.vue";

export default defineExamplePage({
  slug: "calendar",
  title: "Calendar",
  summary:
    "Month and week event schedule with category legend and new-event drawer using AeDatePicker.",
  category: "Apps",
  order: 16,
  fullPage: true,
  component: CalendarExamplePage,
});
