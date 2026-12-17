import { defineComponentPage } from "../../registry/types.js";
import ContentEditorialDocPage from "./ContentEditorialDocPage.vue";

export default defineComponentPage({
  slug: "content-editorial",
  title: "Pricing, invoices, changelog, quotes, and prose",
  summary:
    "Responsive pricing plans with CSS billing intervals, print-friendly invoices with subtotal and tax maths, changelogs, quotes, step flows, and footnotes.",
  tier: 2,
  subpath: "/content",
  category: "Content and marketing",
  icon: "receipt",
  order: 220,
  component: ContentEditorialDocPage,
});
