import { defineExamplePage } from "../../registry/types.js";
import GalleryExamplePage from "./GalleryExamplePage.vue";

export default defineExamplePage({
  slug: "gallery",
  title: "Gallery",
  summary:
    "Event media gallery with category tabs, bundled demo artwork, interactive lightbox and upload queue modal.",
  category: "Apps",
  order: 19,
  fullPage: true,
  component: GalleryExamplePage,
});
