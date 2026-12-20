import { defineComponentPage } from "../../registry/types.js";
import MediaDocPage from "./MediaDocPage.vue";

export default defineComponentPage({
  slug: "media",
  title: "Media and attachments",
  summary:
    "Galleries, masonry, picture tiles, native dialog lightbox, scroll-snap carousels, media cards, audio players, track queues, attachments, avatar walls, and upload grids on the /media subpath.",
  tier: 2,
  subpath: "/media",
  category: "Content and media",
  icon: "photo",
  order: 70,
  components: [
    { name: "Gallery", anchor: "gallery-mixed-ratios-and-masonry" },
    { name: "Lightbox", anchor: "lightbox" },
    { name: "Carousel", anchor: "carousel" },
    { name: "Media card", anchor: "media-card" },
    { name: "Audio player and track list", anchor: "audio-player-and-track-list" },
    { name: "Attachment list", anchor: "attachment-list" },
    { name: "Avatar wall", anchor: "avatar-wall" },
    { name: "Upload list", anchor: "upload-list" },
  ],
  component: MediaDocPage,
});
