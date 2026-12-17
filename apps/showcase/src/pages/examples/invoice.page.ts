import { defineExamplePage } from "../../registry/types.js";
import InvoiceExamplePage from "./InvoiceExamplePage.vue";

export default defineExamplePage({
  slug: "invoice",
  title: "Invoice",
  summary:
    "Print-ready billing statement with line-item totals, VAT calculation and breadcrumb navigation.",
  category: "Apps",
  order: 22,
  fullPage: true,
  component: InvoiceExamplePage,
});
