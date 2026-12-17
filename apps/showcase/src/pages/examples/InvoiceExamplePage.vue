<script setup lang="ts">
import { AeBreadcrumb, useToast } from "@applied-entropy/vue";
import { AeInvoice } from "@applied-entropy/vue/content";
import AppExampleShell from "./_shared/AppExampleShell.vue";
import { createLancacheNavbarItems } from "./_shared/demoData.js";

const emit = defineEmits<{
  navigate: [path: string];
}>();

const { toast } = useToast();

const navbarItems = createLancacheNavbarItems("billing");

const parties = [
  { heading: "From", lines: ["Applied Entropy", "billing@example.net", "AS204776"] },
  { heading: "Billed to", lines: ["Severn LAN Collective", "accounts@example.net"] },
  { heading: "Issued", lines: ["1 Dec 2026", "Due 15 Dec 2026"] },
] as const;

const lineItems = [
  { description: "Event plan, Severn LAN 12", quantity: 1, unitPrice: 49.0 },
  { description: "Extra cache node", quantity: 2, unitPrice: 10.0 },
  { description: "Cache warming, Steam depots", quantity: 1, unitPrice: 15.0 },
  { description: "Transit overage, 120 GB", quantity: 120, unitPrice: 0.02 },
] as const;

function handlePrint(): void {
  toast({
    title: "Print preview ready",
    message: "Invoice INV-2026-0147 formatted for print or PDF.",
    tone: "info",
  });
}
</script>

<template>
  <AppExampleShell
    variant="navbar"
    header-ink
    brand-name="lancache"
    :navbar-items="navbarItems"
    show-search
    show-notifications
    show-header-user-menu
    @navigate="(path) => emit('navigate', path)"
  >
    <div class="ae-container" style="padding-inline: 0; max-width: 820px">
      <header class="ae-page-header">
        <AeBreadcrumb
          truncate
          :items="[
            { label: 'Billing', href: '#/examples/invoice' },
            { label: 'Invoices', href: '#/examples/invoice' },
            { label: 'INV-2026-0147', current: true },
          ]"
        />
      </header>

      <AeInvoice
        title="Invoice"
        heading-tag="h1"
        reference="INV-2026-0147"
        :parties="parties"
        :items="lineItems"
        :tax-rate="0.2"
        tax-label="VAT (20%)"
        currency="GBP"
        locale="en-GB"
        note="Pay by bank transfer, sort code 00-00-00, account 00000000. Quote the invoice number. Demo data."
        :print-handler="handlePrint"
      />
    </div>
  </AppExampleShell>
</template>
