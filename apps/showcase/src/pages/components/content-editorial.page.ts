import { defineComponentPage } from "../../registry/types.js";
import ContentEditorialDocPage from "./ContentEditorialDocPage.vue";

export default defineComponentPage({
  slug: "content-editorial",
  title: "Pricing, invoices, changelog, quotes, and prose",
  summary:
    "Responsive pricing plans with CSS billing intervals, print-friendly invoices with subtotal and tax maths, changelogs, quotes, step flows, and footnotes.",
  tier: 2,
  subpath: "/content",
  category: "Content and media",
  icon: "receipt",
  order: 220,
  components: [
    { name: "Pricing", anchor: "pricing-and-plans-compact-grouped-featured-current" },
    { name: "Invoice", anchor: "invoice-print-friendly-with-live-print-trigger" },
    { name: "Changelog", anchor: "changelog" },
    { name: "Quote", anchor: "quote-howto-and-footnotes" },
    { name: "How-to", anchor: "quote-howto-and-footnotes" },
    { name: "Footnotes", anchor: "quote-howto-and-footnotes" },
  ],
  component: ContentEditorialDocPage,
});
