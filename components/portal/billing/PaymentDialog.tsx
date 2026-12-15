"use client";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { Input } from "@/components/ui/Input";
import { backend } from "@/lib/backend/client";
import {
  PAY_METHODS,
  formatMoney,
  newRequestId,
  paymentProblem,
  periodLabel,
  type Invoice,
  type PayMethod,
} from "@/lib/billing";
import { useToast } from "@/providers/ToastProvider";

export const SELECT_CLASS =
  "h-9 w-full rounded-lg border border-[#E5ECE8] bg-white px-3 text-[13px] text-[#102A22] focus:border-[#01402E] focus:outline-none focus:ring-2 focus:ring-[#01402E]/20 dark:border-[#1E3A2F] dark:bg-[#0D211A] dark:text-[#E8F1ED]";

/**
 * Pay one monthly bill. `as="collector"` records money the collector already received (it counts at
 * once); `as="customer"` sends payment details that the collector confirms before the bill is paid.
 */
export function PaymentDialog({
  invoice,
  as,
  path,
  onClose,
  onDone,
}: {
  invoice: Invoice;
  as: "collector" | "customer";
  path: string;
  onClose: () => void;
  onDone: () => void;
}) {
  const toast = useToast();
  const [method, setMethod] = useState<PayMethod>(as === "collector" ? "Cash" : "MoMo");
  const [reference, setReference] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  // One id per attempt, so a retry after a network error is not counted twice.
  const [requestId] = useState(newRequestId);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    const problem = paymentProblem(method, reference);
    setError(problem);
    if (problem) return;
    setBusy(true);
    try {
      await backend(path, {
        method: "POST",
        body: JSON.stringify({
          request_id: requestId,
          mode: "manual",
          method,
          reference: reference.trim(),
          note: note.trim(),
        }),
      });
      if (as === "collector") toast.success("Payment recorded", `${periodLabel(invoice.period)} is now paid.`);
      else toast.success("Payment sent", "Your collector checks it and confirms. The bill shows as waiting until then.");
      onDone();
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "The payment could not be saved.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog
      open
      onClose={onClose}
      title={as === "collector" ? "Record a payment" : "Pay this bill"}
      subtitle={`${invoice.customer_name ? `${invoice.customer_name} · ` : ""}${periodLabel(invoice.period)} · ${formatMoney(invoice.amount, invoice.currency)}`}
    >
      <form className="space-y-4" onSubmit={submit} noValidate>
        <p className="text-[12.5px] text-[#5F6F68] dark:text-[#9CB2A8]">
          {as === "collector"
            ? "Cash, MoMo, Airtel Money or a bank transfer you have already received. The bill is marked paid."
            : "Pay by MoMo, Airtel Money, bank transfer or cash, then enter the reference. Your collector confirms it."}
        </p>
        <div className="space-y-1.5">
          <label htmlFor="pay-method" className="block text-[12.5px] font-medium text-[#102A22] dark:text-[#E8F1ED]">
            Method
          </label>
          <select
            id="pay-method"
            className={SELECT_CLASS}
            value={method}
            onChange={(event) => setMethod(event.target.value as PayMethod)}
          >
            {PAY_METHODS.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </div>
        <Input
          label={method === "Cash" ? "Receipt number (optional)" : "Transaction reference"}
          required={method !== "Cash"}
          value={reference}
          onChange={(event) => setReference(event.target.value)}
          placeholder={method === "Cash" ? "e.g. receipt 0142" : "e.g. MP241215.1432.A12345"}
          maxLength={120}
        />
        <Input label="Note (optional)" value={note} onChange={(event) => setNote(event.target.value)} maxLength={1000} />

        {error && (
          <p role="alert" className="rounded-lg bg-red-50 p-3 text-[12.5px] text-red-800">
            {error}
          </p>
        )}
        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={busy}>
            {as === "collector" ? "Record payment" : "Send payment details"}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
