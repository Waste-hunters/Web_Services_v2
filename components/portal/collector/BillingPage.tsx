"use client";
import { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, CheckCircle2, Clock, FlaskConical, RefreshCw, Wallet, X } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { Input } from "@/components/ui/Input";
import { KpiCard } from "@/components/ui/KpiCard";
import { Skeleton } from "@/components/ui/Skeleton";
import { PaymentDialog, SELECT_CLASS } from "@/components/portal/billing/PaymentDialog";
import { Section, Table } from "@/components/portal/Section";
import { backend } from "@/lib/backend/client";
import { useBackend } from "@/lib/backend/hooks";
import {
  formatMoney,
  invoiceState,
  periodLabel,
  type BillingSummary,
  type Customer,
  type Invoice,
  type Payment,
} from "@/lib/billing";
import { cn } from "@/lib/utils";
import { useAuth } from "@/providers/AuthProvider";
import { useToast } from "@/providers/ToastProvider";

const BASE = "/v1/collector/current";
const FILTERS = [
  { value: "", label: "All bills" },
  { value: "unpaid", label: "Unpaid" },
  { value: "pending", label: "Waiting" },
  { value: "paid", label: "Paid" },
] as const;

const when = (iso?: string | null) =>
  iso ? new Date(iso).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" }) : "—";

/** The collector's money: monthly bills, payments to confirm, and payments received. */
export function BillingPage() {
  const { session } = useAuth();
  const toast = useToast();
  const router = useRouter();
  const params = useSearchParams();
  const canManage = session?.backendRole === "collector_admin";
  const customerId = params.get("customer") || "";
  const [status, setStatus] = useState("");

  const invoicePath = `${BASE}/invoices?limit=100${status ? `&status=${status}` : ""}${customerId ? `&customer_id=${customerId}` : ""}`;
  const summary = useBackend<BillingSummary>(`${BASE}/billing-summary`);
  const invoices = useBackend<Invoice[]>(invoicePath);
  const allInvoices = useBackend<Invoice[]>(`${BASE}/invoices?limit=100`);
  const payments = useBackend<Payment[]>("/v1/billing/current/payments?limit=100");
  const customers = useBackend<Customer[]>(`${BASE}/customers?limit=100`);

  const [paying, setPaying] = useState<Invoice | null>(null);
  const [deciding, setDeciding] = useState<{ payment: Payment; status: "confirmed" | "rejected" } | null>(null);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);

  const invoiceById = useMemo(() => new Map((allInvoices.data || []).map((i) => [i.id, i])), [allInvoices.data]);
  const billPayments = useMemo(() => (payments.data || []).filter((p) => p.invoice_id), [payments.data]);
  const waiting = billPayments.filter((p) => p.status === "pending");
  const history = billPayments.filter((p) => p.status !== "pending");
  const customer = (customers.data || []).find((c) => c.id === customerId);
  const currency = summary.data?.currency || "RWF";

  function reloadAll() {
    summary.reload();
    invoices.reload();
    allInvoices.reload();
    payments.reload();
  }

  async function decide() {
    if (!deciding) return;
    setBusy(true);
    try {
      await backend(`/v1/billing/current/payments/${deciding.payment.id}/verification-decisions`, {
        method: "POST",
        body: JSON.stringify({
          expected_version: deciding.payment.version,
          status: deciding.status,
          reason: reason.trim(),
        }),
      });
      toast.success(
        deciding.status === "confirmed" ? "Payment confirmed" : "Payment rejected",
        deciding.status === "confirmed" ? "The bill is now paid." : "The bill is unpaid again and the customer can pay once more.",
      );
      setDeciding(null);
      setReason("");
      reloadAll();
    } catch (error) {
      toast.error("Could not save the decision", error instanceof Error ? error.message : undefined);
    } finally {
      setBusy(false);
    }
  }

  const billFor = (p: Payment) => (p.invoice_id ? invoiceById.get(p.invoice_id) : undefined);
  const paymentCell = (p: Payment) => {
    const bill = billFor(p);
    return (
      <span>
        <span className="font-semibold text-[#102A22] dark:text-[#E8F1ED]">{bill?.customer_name || "Customer"}</span>
        <span className="block text-[12px] text-[#7D9188]">{periodLabel(p.period || bill?.period)}</span>
      </span>
    );
  };
  const methodCell = (p: Payment) =>
    p.mode === "simulated" ? (
      <Badge tone="purple">
        <FlaskConical className="h-3 w-3" aria-hidden="true" /> Test payment
      </Badge>
    ) : (
      <span>
        {p.method}
        <span className="block font-mono text-[11.5px] text-[#7D9188]">{p.reference}</span>
      </span>
    );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Bills and payments"
        subtitle="Every customer gets a bill each month. Confirm payments customers send you, or record money you received."
        breadcrumbs={[{ label: "Collector", href: "/company" }, { label: "Bills and payments" }]}
        actions={
          <Button variant="outline" size="sm" onClick={reloadAll} leftIcon={<RefreshCw className="h-3.5 w-3.5" />}>
            Refresh
          </Button>
        }
      />

      <section aria-label="Billing figures" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {summary.loading || !summary.data ? (
          [0, 1, 2, 3].map((index) => <Skeleton key={index} className="h-[132px] w-full rounded-xl" />)
        ) : (
          <>
            <KpiCard label="Outstanding" value={formatMoney(summary.data.outstanding, currency)} icon={AlertCircle} subtext="Unpaid and waiting bills" />
            <KpiCard
              label="To confirm"
              value={formatMoney(summary.data.awaiting_confirmation, currency)}
              icon={Clock}
              badgeTone="warning"
              badgeText={waiting.length ? `${waiting.length} waiting` : undefined}
              subtext="Sent by customers"
            />
            <KpiCard label="Received this month" value={formatMoney(summary.data.received_this_month, currency)} icon={Wallet} subtext="Confirmed real payments" />
            <KpiCard
              label="Test payments"
              value={formatMoney(summary.data.test_payments_this_month, currency)}
              icon={FlaskConical}
              badgeTone="neutral"
              subtext="This month, not counted as money"
            />
          </>
        )}
      </section>

      {waiting.length > 0 && (
        <Section
          title="Waiting for your confirmation"
          subtitle="Check each payment against your MoMo, Airtel or bank statement before confirming."
          flush
        >
          <Table
            rows={waiting}
            rowKey={(p) => p.id}
            columns={[
              { header: "Customer", render: paymentCell },
              { header: "Amount", align: "right", render: (p) => <span className="font-medium">{formatMoney(p.amount, p.currency)}</span> },
              { header: "Paid with", render: methodCell },
              { header: "Sent", render: (p) => when(p.created_at) },
              {
                header: "Actions",
                align: "right",
                render: (p) =>
                  canManage ? (
                    <div className="flex justify-end gap-1.5">
                      <Button size="sm" leftIcon={<CheckCircle2 className="h-3.5 w-3.5" />} onClick={() => setDeciding({ payment: p, status: "confirmed" })}>
                        Confirm
                      </Button>
                      <Button size="sm" variant="outline" leftIcon={<X className="h-3.5 w-3.5" />} onClick={() => setDeciding({ payment: p, status: "rejected" })}>
                        Reject
                      </Button>
                    </div>
                  ) : null,
              },
            ]}
          />
        </Section>
      )}

      <Section
        title={customer ? `Bills for ${customer.name}` : "Monthly bills"}
        subtitle={summary.data?.notice || "Test payments are labelled and never count as money received."}
        flush
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <div role="tablist" aria-label="Filter bills" className="flex rounded-lg border border-[#E6ECE9] p-0.5 dark:border-[#1E3A2F]">
              {FILTERS.map((f) => (
                <button
                  key={f.value}
                  role="tab"
                  aria-selected={status === f.value}
                  onClick={() => setStatus(f.value)}
                  className={cn(
                    "rounded-md px-2.5 py-1 text-[12px] font-medium",
                    status === f.value ? "bg-[#01402E] text-white" : "text-[#5F6F68] hover:bg-[#F7FAF8] dark:text-[#9CB2A8]",
                  )}
                >
                  {f.label}
                </button>
              ))}
            </div>
            <select
              aria-label="Customer"
              className={cn(SELECT_CLASS, "w-48")}
              value={customerId}
              onChange={(event) =>
                router.replace(event.target.value ? `/company/billing?customer=${event.target.value}` : "/company/billing")
              }
            >
              <option value="">All customers</option>
              {(customers.data || []).map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        }
      >
        {invoices.loading ? (
          <div className="space-y-3 p-5">
            {[0, 1, 2].map((index) => (
              <Skeleton key={index} className="h-10 w-full" />
            ))}
          </div>
        ) : invoices.error ? (
          <p role="alert" className="m-5 rounded-xl bg-red-50 p-4 text-[13px] text-red-800">
            {invoices.error.message}
          </p>
        ) : (
          <Table
            rows={invoices.data || []}
            rowKey={(i) => i.id}
            empty={
              <EmptyState
                title="No bills here"
                description={status ? "No bills with this status." : "Bills appear once you add customers with a monthly fee."}
              />
            }
            columns={[
              {
                header: "Customer",
                render: (i) => <span className="font-semibold text-[#102A22] dark:text-[#E8F1ED]">{i.customer_name || "Customer"}</span>,
              },
              { header: "Month", render: (i) => periodLabel(i.period) },
              { header: "Amount", align: "right", render: (i) => <span className="font-medium">{formatMoney(i.amount, i.currency)}</span> },
              {
                header: "Status",
                render: (i) => {
                  const state = invoiceState(i);
                  return <Badge tone={state.tone}>{state.label}</Badge>;
                },
              },
              { header: "Paid on", render: (i) => when(i.paid_at) },
              {
                header: "Actions",
                align: "right",
                render: (i) =>
                  canManage && i.status === "unpaid" ? (
                    <Button size="sm" variant="outline" leftIcon={<Wallet className="h-3.5 w-3.5" />} onClick={() => setPaying(i)}>
                      Record payment
                    </Button>
                  ) : null,
              },
            ]}
          />
        )}
      </Section>

      <Section title="Payment history" subtitle="Confirmed and rejected payments, newest first." flush>
        {payments.loading ? (
          <div className="space-y-3 p-5">
            {[0, 1].map((index) => (
              <Skeleton key={index} className="h-10 w-full" />
            ))}
          </div>
        ) : (
          <Table
            rows={history}
            rowKey={(p) => p.id}
            empty={<EmptyState title="No payments yet" description="Payments you record or confirm appear here." />}
            columns={[
              { header: "Customer", render: paymentCell },
              { header: "Amount", align: "right", render: (p) => <span className="font-medium">{formatMoney(p.amount, p.currency)}</span> },
              { header: "Paid with", render: methodCell },
              {
                header: "Result",
                render: (p) =>
                  p.status === "confirmed" ? <Badge tone="green">Confirmed</Badge> : <Badge tone="red">Rejected</Badge>,
              },
              { header: "Date", render: (p) => when(p.created_at) },
            ]}
          />
        )}
      </Section>

      {paying && (
        <PaymentDialog
          invoice={paying}
          as="collector"
          path={`${BASE}/invoices/${paying.id}/payments`}
          onClose={() => setPaying(null)}
          onDone={() => {
            setPaying(null);
            reloadAll();
          }}
        />
      )}

      {deciding && (
        <Dialog
          open
          onClose={() => setDeciding(null)}
          title={deciding.status === "confirmed" ? "Confirm this payment?" : "Reject this payment?"}
          subtitle={`${billFor(deciding.payment)?.customer_name || "Customer"} · ${periodLabel(deciding.payment.period)} · ${formatMoney(deciding.payment.amount, deciding.payment.currency)}`}
        >
          <form
            className="space-y-4"
            onSubmit={(event) => {
              event.preventDefault();
              void decide();
            }}
          >
            {deciding.payment.mode !== "simulated" && (
              <p className="rounded-lg bg-[#F7FAF8] p-3 text-[12.5px] text-[#3F524A] dark:bg-[#122B22] dark:text-[#C2D3CB]">
                {deciding.payment.method} reference <span className="font-mono font-semibold">{deciding.payment.reference}</span>
              </p>
            )}
            <Input
              label={deciding.status === "confirmed" ? "Note" : "Reason (the customer sees this)"}
              required
              minLength={3}
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              placeholder={deciding.status === "confirmed" ? "e.g. Matched on MoMo statement" : "e.g. Reference not found on our statement"}
            />
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setDeciding(null)}>
                Cancel
              </Button>
              <Button type="submit" variant={deciding.status === "rejected" ? "danger" : "primary"} loading={busy} disabled={reason.trim().length < 3}>
                {deciding.status === "confirmed" ? "Confirm payment" : "Reject payment"}
              </Button>
            </div>
          </form>
        </Dialog>
      )}
    </div>
  );
}
