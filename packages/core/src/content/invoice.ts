import { normalizeLocale } from "../locale.js";

export interface AeInvoiceLineItem {
  id?: string;
  description: string;
  quantity: number;
  unitPrice: number;
}

export interface AeInvoiceTaxOptions {
  taxRate?: number;
  discount?: number;
}

export interface AeInvoiceTotals {
  lineTotals: number[];
  subtotal: number;
  discount: number;
  taxableAmount: number;
  tax: number;
  total: number;
}

export function roundCurrency(value: number): number {
  if (!Number.isFinite(value)) {
    return 0;
  }
  const sign = value < 0 ? -1 : 1;
  return (sign * Math.round((Math.abs(value) + Number.EPSILON) * 100)) / 100;
}

export function calculateInvoiceTotals(
  items: readonly AeInvoiceLineItem[],
  options: AeInvoiceTaxOptions = {},
): AeInvoiceTotals {
  const lineTotals = items.map((item) => roundCurrency(item.quantity * item.unitPrice));
  const subtotal = roundCurrency(lineTotals.reduce((acc, value) => acc + value, 0));
  const rawDiscount = options.discount ?? 0;
  const discount = roundCurrency(Math.min(Math.max(0, rawDiscount), Math.max(0, subtotal)));
  const taxableAmount = roundCurrency(subtotal - discount);
  const taxRate = Math.max(0, options.taxRate ?? 0);
  const tax = roundCurrency(taxableAmount * taxRate);
  const total = roundCurrency(taxableAmount + tax);

  return {
    lineTotals,
    subtotal,
    discount,
    taxableAmount,
    tax,
    total,
  };
}

export function formatCurrency(amount: number, currency = "GBP", locale?: string): string {
  return new Intl.NumberFormat(normalizeLocale(locale), {
    style: "currency",
    currency,
  }).format(roundCurrency(amount));
}
