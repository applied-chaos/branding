<script setup lang="ts">
import { getDefaultLocale } from "@applied-entropy/core";
import {
  calculateInvoiceTotals,
  formatCurrency,
  type AeInvoiceLineItem,
} from "@applied-entropy/core/content";
import { computed, useId } from "vue";
import AeIcon from "../AeIcon.vue";

export interface AeInvoiceParty {
  heading: string;
  lines: readonly string[];
}

export interface AeInvoiceProps {
  title?: string;
  reference?: string;
  parties?: readonly AeInvoiceParty[];
  items?: readonly AeInvoiceLineItem[];
  taxRate?: number;
  taxLabel?: string;
  discount?: number;
  discountLabel?: string;
  subtotalLabel?: string;
  totalLabel?: string;
  currency?: string;
  locale?: string;
  note?: string;
  printable?: boolean;
  printLabel?: string;
  printHandler?: () => void;
  headingTag?: "h1" | "h2" | "h3";
}

const props = withDefaults(defineProps<AeInvoiceProps>(), {
  title: "Invoice",
  reference: undefined,
  parties: () => [],
  items: () => [],
  taxRate: 0,
  taxLabel: "Tax",
  discount: 0,
  discountLabel: "Discount",
  subtotalLabel: "Subtotal",
  totalLabel: "Amount due",
  currency: "GBP",
  locale: undefined,
  note: undefined,
  printable: true,
  printLabel: "Print or save as PDF",
  printHandler: undefined,
  headingTag: "h2",
});

const emit = defineEmits<{
  print: [];
}>();

const titleId = useId();

const totals = computed(() =>
  calculateInvoiceTotals(props.items, {
    taxRate: props.taxRate,
    discount: props.discount,
  }),
);

const partyHeadingTag = computed<"h2" | "h3" | "h4">(() => {
  if (props.headingTag === "h1") {
    return "h2";
  }
  if (props.headingTag === "h2") {
    return "h3";
  }
  return "h4";
});

const resolvedLocale = computed(() => props.locale ?? getDefaultLocale());

function money(amount: number): string {
  return formatCurrency(amount, props.currency, resolvedLocale.value);
}

function handlePrint(): void {
  emit("print");
  if (props.printHandler) {
    props.printHandler();
    return;
  }
  if (typeof window !== "undefined") {
    window.print();
  }
}
</script>

<template>
  <article class="ae-invoice" :aria-labelledby="titleId">
    <header class="ae-invoice__head">
      <div>
        <component :is="headingTag" :id="titleId" class="ae-invoice__title">{{ title }}</component>
        <p v-if="reference" class="ae-invoice__ref">{{ reference }}</p>
      </div>
      <div>
        <slot name="actions">
          <button
            v-if="printable"
            class="ae-btn ae-btn--ghost ae-btn--sm ae-invoice__print"
            type="button"
            @click="handlePrint"
          >
            <AeIcon name="download" />{{ printLabel }}
          </button>
        </slot>
      </div>
    </header>

    <div v-if="parties.length > 0 || $slots.parties" class="ae-invoice__parties">
      <slot name="parties">
        <div v-for="party in parties" :key="party.heading">
          <component :is="partyHeadingTag">{{ party.heading }}</component>
          <p>
            <template v-for="(line, idx) in party.lines" :key="idx">
              <br v-if="idx > 0" />{{ line }}
            </template>
          </p>
        </div>
      </slot>
    </div>

    <slot>
      <table v-if="items.length > 0">
        <thead>
          <tr>
            <th scope="col">Description</th>
            <th scope="col">Qty</th>
            <th scope="col">Unit</th>
            <th scope="col">Amount</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(item, idx) in items" :key="item.id ?? idx">
            <td>{{ item.description }}</td>
            <td>{{ item.quantity }}</td>
            <td>{{ money(item.unitPrice) }}</td>
            <td>{{ money(totals.lineTotals[idx] ?? 0) }}</td>
          </tr>
        </tbody>
      </table>

      <dl v-if="items.length > 0" class="ae-invoice__totals">
        <div>
          <dt>{{ subtotalLabel }}</dt>
          <dd>{{ money(totals.subtotal) }}</dd>
        </div>
        <div v-if="totals.discount > 0">
          <dt>{{ discountLabel }}</dt>
          <dd>-{{ money(totals.discount) }}</dd>
        </div>
        <div v-if="taxRate > 0">
          <dt>{{ taxLabel }}</dt>
          <dd>{{ money(totals.tax) }}</dd>
        </div>
        <div class="ae-invoice__due">
          <dt>{{ totalLabel }}</dt>
          <dd>{{ money(totals.total) }}</dd>
        </div>
      </dl>
    </slot>

    <p v-if="note || $slots.note" class="ae-invoice__note">
      <slot name="note">{{ note }}</slot>
    </p>
  </article>
</template>
