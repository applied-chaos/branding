import { defineExamplePage } from "../../registry/types.js";
import FilesExamplePage from "./FilesExamplePage.vue";

export default defineExamplePage({
  slug: "files",
  title: "Files",
  summary:
    "Event file manager with keyboard tree navigation, dropzone upload, filterable sortable table and code preview drawer.",
  category: "Apps",
  order: 18,
  fullPage: true,
  component: FilesExamplePage,
});
