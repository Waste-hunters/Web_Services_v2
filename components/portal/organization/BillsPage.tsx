"use client";
import { useMemo, useState } from "react";
import { AlertCircle, CheckCircle2, Clock, FlaskConical, RefreshCw, Wallet } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { KpiCard } from "@/components/ui/KpiCard";
import { Skeleton } from "@/components/ui/Skeleton";
import { PaymentDialog } from "@/components/portal/billing/PaymentDialog";
import { Section, Table } from "@/components/portal/Section";
import { useBackend } from "@/lib/backend/hooks";
import { formatMoney, invoiceState, periodLabel, type BillingSummary, type Invoice, type Payment } from "@/lib/billing";
import { useAuth } from "@/providers/AuthProvider";

const PAYERS = ["company_admin", "org_admin"];

const when = (iso?: string | null) =>
  iso ? new Date(iso).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" }) : "—";

/** A business's monthly bills from its waste collection company, and paying them. */
export function BillsPage() {
  const { session } = useAuth();
  const canPay = PAYERS.includes(session?.backendRole || "");
  const invoices = useBackend<Invoice[]>("/v1/companies/current/invoices?limit=100");
  const payments = useBackend<Payment[]>("/v1/billing/current/payments?limit=100");
  const [paying, setPaying] = useState<Invoice | null>(null);

  const rows = useMemo(() => invoices.data || [], [invoices.data]);
  const summary = (invoices.meta?.summary as BillingSummary | undefined) || null;
  const currency = summary?.currency || rows[0]?.currency || "RWF";
  const unpaid = rows.filter((i) => i.status === "unpaid");
  const billById = useMemo(() => new Map(rows.map((i) => [i.id, i])), [rows]);
  const billPayments = useMemo(() => (payments.data || []).filter((p) => p.invoice_id), [payments.data]);
  const latestNote = (invoiceId: string) =>
    billPayments.find((p) => p.invoice_id === invoiceId && p.status === "rejected")?.note.split("Decision:").at(-1)?.trim();

  function reloadAll() {
    invoices.reload();
    payments.reload();
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Collection bills"
        subtitle="Your monthly waste collection bills. Pay with MoMo, Airtel Money, a bank transfer or cash, then send the details here; your collector confirms them."
        breadcrumbs={[{ label: "Organization", href: "/organization" }, { label: "Collection bills" }]}
        actions={
          <Button variant="outline" size="sm" onClick={reloadAll} leftIcon={<RefreshCw className="h-3.5 w-3.5" />}>
            Refresh
          </Button>
        }
      />

      <section aria-label="Billing figures" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {invoices.loading ? (
          [0, 1, 2, 3].map((index) => <Skeleton key={index} className="h-[132px] w-full rounded-xl" />)
        ) : (
          <>
            <KpiCard
              label="To pay"
              value={formatMoney(summary ? Number(summary.outstanding) - Number(summary.awaiting_confirmation) : 0, currency)}
              icon={AlertCircle}
              badgeTone="danger"
              badgeText={unpaid.length ? `${unpaid.length} unpaid` : undefined}
              subtext={unpaid.length ? "Unpaid monthly bills" : "Nothing to pay"}
            />
            <KpiCard label="Waiting for your collector" value={formatMoney(summary?.awaiting_confirmation, currency)} icon={Clock} subtext="Sent, not yet confirmed" />
            <KpiCard label="Paid this month" value={formatMoney(summary?.received_this_month, currency)} icon={CheckCircle2} subtext="Confirmed payments" />
            <KpiCard label="Test payments" value={formatMoney(summary?.test_payments_this_month, currency)} icon={FlaskConical} badgeTone="neutral" subtext="Labelled, not real money" />
          </>
        )}
      </section>

      {!canPay && unpaid.length > 0 && (
        <p className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-[13px] text-amber-900">
          Only your organization&apos;s administrator can send payments. You can see the bills here.
        </p>
      )}

      <Section title="Monthly bills" subtitle={summary?.notice || "Test payments are labelled and never count as money received."} flush>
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
            rows={rows}
            rowKey={(i) => i.id}
            empty={
              <EmptyState
                title="No bills yet"
                description="When your waste collection company adds you as a customer on Wastenet, your monthly bills appear here."
              />
            }
            columns={[
              {
                header: "Month",
                render: (i) => (
                  <span>
                    <span className="font-semibold text-[#102A22] dark:text-[#E8F1ED]">{periodLabel(i.period)}</span>
                    {i.customer_name && <span className="block text-[12px] text-[#7D9188]">{i.customer_name}</span>}
                  </span>
                ),
              },
              { header: "Amount", align: "right", render: (i) => <span className="font-medium">{formatMoney(i.amount, i.currency)}</span> },
              {
                header: "Status",
                render: (i) => {
                  const state = invoiceState(i);
                  const rejected = i.status === "unpaid" ? latestNote(i.id) : undefined;
                  return (
                    <span>
                      <Badge tone={state.tone}>{state.label}</Badge>
                      {rejected && <span className="mt-1 block max-w-xs text-[11.5px] text-red-700">Last payment rejected: {rejected}</span>}
                    </span>
                  );
                },
              },
              { header: "Paid on", render: (i) => when(i.paid_at) },
              {
                header: "Actions",
                align: "right",
                render: (i) =>
                  canPay && i.status === "unpaid" ? (
                    <Button size="sm" leftIcon={<Wallet className="h-3.5 w-3.5" />} onClick={() => setPaying(i)}>
                      Pay
                    </Button>
                  ) : null,
              },
            ]}
          />
        )}
      </Section>

      <Section title="Your payments" subtitle="Payments you sent for these bills, newest first." flush>
        {payments.loading ? (
          <div className="space-y-3 p-5">
            <Skeleton className="h-10 w-full" />
          </div>
        ) : (
          <Table
            rows={billPayments}
            rowKey={(p) => p.id}
            empty={<EmptyState title="No payments yet" description="Payments you send appear here with their status." />}
            columns={[
              { header: "Month", render: (p) => periodLabel(p.period || (p.invoice_id ? billById.get(p.invoice_id)?.period : null)) },
              { header: "Amount", align: "right", render: (p) => formatMoney(p.amount, p.currency) },
              {
                header: "Paid with",
                render: (p) =>
                  p.mode === "simulated" ? (
                    <Badge tone="purple">
                      <FlaskConical className="h-3 w-3" aria-hidden="true" /> Test payment
                    </Badge>
                  ) : (
                    <span>
                      {p.method}
                      <span className="block font-mono text-[11.5px] text-[#7D9188]">{p.reference}</span>
                    </span>
                  ),
              },
              {
                header: "Status",
                render: (p) =>
                  p.status === "confirmed" ? (
                    <Badge tone="green">Confirmed</Badge>
                  ) : p.status === "rejected" ? (
                    <Badge tone="red">Rejected</Badge>
                  ) : (
                    <Badge tone="amber">Waiting for confirmation</Badge>
                  ),
              },
              { header: "Sent", render: (p) => when(p.created_at) },
            ]}
          />
        )}
      </Section>

      {paying && (
        <PaymentDialog
          invoice={paying}
          as="customer"
          path={`/v1/companies/current/invoices/${paying.id}/payments`}
          onClose={() => setPaying(null)}
          onDone={() => {
            setPaying(null);
            reloadAll();
          }}
        />
      )}
    </div>
  );
}
