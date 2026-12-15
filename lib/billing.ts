// Monthly collection billing: shared types and formatting for the collector and business portals.

export type InvoiceStatus = "unpaid" | "pending" | "paid";

export type Invoice = {
  id: string;
  customer_id: string;
  customer_name?: string | null;
  period: string;
  amount: string;
  currency: string;
  status: InvoiceStatus | string;
  paid_at?: string | null;
  paid_by_test: boolean;
  version: number;
};

export type Payment = {
  id: string;
  invoice_id?: string | null;
  order_id?: string | null;
  amount: string;
  currency: string;
  period?: string | null;
  method: string;
  mode: string;
  status: string;
  reference: string;
  note: string;
  created_at: string;
  version: number;
};

export type Customer = {
  id: string;
  customer_type: "resident" | "business" | string;
  business_id?: string | null;
  user_id?: string | null;
  name: string;
  category: string;
  phone: string;
  email?: string | null;
  district: string;
  sector: string;
  address: string;
  monthly_fee: string;
  currency: string;
  billing_start: string;
  hold_active: boolean;
  version: number;
};

export type BillingSummary = {
  outstanding: string;
  awaiting_confirmation: string;
  received_this_month: string;
  test_payments_this_month: string;
  currency: string;
  notice?: string;
};

export const PAY_METHODS = ["MoMo", "Airtel Money", "Bank Transfer", "Cash"] as const;
export type PayMethod = (typeof PAY_METHODS)[number];

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

/** "RWF 25,000" from the API's decimal strings. */
export function formatMoney(amount: string | number | null | undefined, currency = "RWF"): string {
  const value = Number(amount ?? 0);
  if (!Number.isFinite(value)) return `${currency} —`;
  return `${currency} ${Math.round(value).toLocaleString("en-US")}`;
}

/** "2026-12" → "December 2026". */
export function periodLabel(period: string | null | undefined): string {
  const match = /^(\d{4})-(\d{2})$/.exec(period || "");
  if (!match) return period || "—";
  const month = MONTHS[Number(match[2]) - 1];
  return month ? `${month} ${match[1]}` : period || "—";
}

/** Plain words for a bill's state, including test payments. */
export function invoiceState(invoice: Pick<Invoice, "status" | "paid_by_test">): {
  label: string;
  tone: "green" | "amber" | "red" | "purple";
} {
  if (invoice.status === "paid")
    return invoice.paid_by_test ? { label: "Paid (test)", tone: "purple" } : { label: "Paid", tone: "green" };
  if (invoice.status === "pending") return { label: "Waiting for confirmation", tone: "amber" };
  return { label: "Unpaid", tone: "red" };
}

/** A manual payment needs a transaction reference unless it was cash. */
export function paymentProblem(mode: "manual" | "simulated", method: PayMethod, reference: string): string | null {
  if (mode === "manual" && method !== "Cash" && reference.trim().length < 3)
    return "Enter the transaction reference from the MoMo, Airtel or bank receipt.";
  return null;
}

// Idempotency key for one payment attempt (works on plain HTTP too).
export { newRequestId } from "@/lib/backend/request-id";
