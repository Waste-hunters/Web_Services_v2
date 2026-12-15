"use client";
import { useState } from "react";
import { FlaskConical, Receipt } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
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
import { cn } from "@/lib/utils";
import { useToast } from "@/providers/ToastProvider";

export const SELECT_CLASS =
  "h-9 w-full rounded-lg border border-[#E5ECE8] bg-white px-3 text-[13px] text-[#102A22] focus:border-[#01402E] focus:outline-none focus:ring-2 focus:ring-[#01402E]/20 dark:border-[#1E3A2F] dark:bg-[#0D211A] dark:text-[#E8F1ED]";

/**
 * Pay one monthly bill. `as="collector"` records money the collector already received (it counts at
 * once); `as="customer"` sends payment details that the collector confirms before the bill is paid.
 * Either side can use a clearly labelled test payment, which never counts as money received.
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
  const [mode, setMode] = useState<"manual" | "simulated">("manual");
  const [method, setMethod] = useState<PayMethod>(as === "collector" ? "Cash" : "MoMo");
  const [reference, setReference] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  // One id per attempt, so a retry after a network error is not counted twice.
  const [requestId] = useState(newRequestId);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    const problem = paymentProblem(mode, method, reference);
    setError(problem);
    if (problem) return;
    setBusy(true);
    try {
      await backend(path, {
        method: "POST",
        body: JSON.stringify({
          request_id: requestId,
          mode,
          method,
          reference: mode === "manual" ? reference.trim() : "",
          note: note.trim(),
        }),
      });
      if (mode === "simulated") toast.success("Test payment recorded", "It is labelled as a test and does not count as money received.");
      else if (as === "collector") toast.success("Payment recorded", `${periodLabel(invoice.period)} is now paid.`);
      else toast.success("Payment sent", "Your collector checks it and confirms. The bill shows as waiting until then.");
      onDone();
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "The payment could not be saved.");
    } finally {
      setBusy(false);
    }
  }

  const choice = (value: "manual" | "simulated", title: string, body: string, Icon: typeof Receipt) => (
    <label
      className={cn(
        "flex cursor-pointer gap-3 rounded-xl border p-3 transition-colors",
        mode === value
          ? "border-[#01402E] bg-[#01402E]/5 dark:border-[#10B981]"
          : "border-[#E6ECE9] hover:bg-[#F7FAF8] dark:border-[#1E3A2F]",
      )}
    >
      <input
        type="radio"
        name="mode"
        value={value}
        checked={mode === value}
        onChange={() => setMode(value)}
        className="mt-1 accent-[#01402E]"
      />
      <span>
        <span className="flex items-center gap-1.5 text-[13px] font-semibold text-[#102A22] dark:text-[#E8F1ED]">
          <Icon className="h-3.5 w-3.5" aria-hidden="true" /> {title}
        </span>
        <span className="block text-[12px] text-[#5F6F68] dark:text-[#9CB2A8]">{body}</span>
      </span>
    </label>
  );

  return (
    <Dialog
      open
      onClose={onClose}
      title={as === "collector" ? "Record a payment" : "Pay this bill"}
      subtitle={`${invoice.customer_name ? `${invoice.customer_name} · ` : ""}${periodLabel(invoice.period)} · ${formatMoney(invoice.amount, invoice.currency)}`}
    >
      <form className="space-y-4" onSubmit={submit} noValidate>
        <fieldset className="space-y-2">
          <legend className="mb-1 text-[12.5px] font-medium text-[#102A22] dark:text-[#E8F1ED]">
            {as === "collector" ? "What did you receive?" : "How are you paying?"}
          </legend>
          {choice(
            "manual",
            as === "collector" ? "Money received" : "I paid outside Wastrica",
            as === "collector"
              ? "Cash, MoMo, Airtel Money or a bank transfer you have already received. The bill is marked paid."
              : "MoMo, Airtel Money, bank transfer or cash. Your collector confirms it.",
            Receipt,
          )}
          {choice(
            "simulated",
            "Test payment",
            "For trying Wastrica out. No money moves and it is labelled as a test everywhere.",
            FlaskConical,
          )}
        </fieldset>

        {mode === "manual" && (
          <>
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
          </>
        )}
        {mode === "simulated" && (
          <p className="flex items-start gap-2 rounded-lg bg-purple-50 p-3 text-[12.5px] text-purple-900 dark:bg-purple-950/50 dark:text-purple-200">
            <Badge tone="purple">Test</Badge>
            The bill will show as &ldquo;Paid (test)&rdquo; and is left out of money received.
          </p>
        )}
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
            {mode === "simulated" ? "Record test payment" : as === "collector" ? "Record payment" : "Send payment details"}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
