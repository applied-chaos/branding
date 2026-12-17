import { defineComponentPage } from "../../registry/types.js";
import MediaDocPage from "./MediaDocPage.vue";

export default defineComponentPage({
  slug: "media",
  title: "Media and attachments",
  summary:
    "Galleries, masonry, picture tiles, native dialog lightbox, scroll-snap carousels, media cards, audio players, track queues, attachments, avatar walls, and upload grids on the /media subpath.",
  tier: 2,
  subpath: "/media",
  category: "Media",
  icon: "photo",
  order: 70,
  component: MediaDocPage,
});
