'use client';

import React, { useEffect, useState } from 'react';
import { Dialog } from '@/components/ui/Dialog';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { PAYMENT_METHODS, formatRwf } from '@/lib/constants/district';
import { recordDistrictPayment } from '@/lib/api/district/payers';
import { useToast } from '@/providers/ToastProvider';
import type { DistrictPayer, PaymentMethod } from '@/types/district';

export function RecordPaymentDialog({
  open,
  onClose,
  payers,
  initialPayer,
  onSuccess,
}: {
  open: boolean;
  onClose: () => void;
  payers: DistrictPayer[];
  initialPayer?: DistrictPayer | null;
  onSuccess: () => void;
}) {
  const toast = useToast();
  const [payerId, setPayerId] = useState('');
  const [amountRwf, setAmountRwf] = useState('');
  const [method, setMethod] = useState<PaymentMethod>('MoMo');
  const [reference, setReference] = useState('');
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    const target =
      initialPayer ??
      payers.find((p) => p.balanceRwf > 0) ??
      payers[0] ??
      null;
    if (target) {
      setPayerId(target.id);
      setAmountRwf(String(target.balanceRwf > 0 ? target.balanceRwf : target.monthlyFeeRwf));
    }
    setReference('');
    setNote('');
  }, [open, initialPayer, payers]);

  const selectedPayer = payers.find((p) => p.id === payerId);

  const handlePayerChange = (nextId: string) => {
    setPayerId(nextId);
    const found = payers.find((p) => p.id === nextId);
    if (found) {
      setAmountRwf(String(found.balanceRwf > 0 ? found.balanceRwf : found.monthlyFeeRwf));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!payerId) return;
    setSaving(true);
    try {
      const res = await recordDistrictPayment({
        payerId,
        amountRwf: Number(amountRwf),
        method,
        reference,
        note,
      });
      toast.success(
        'Payment recorded',
        `${res.payment.receiptNo} · ${formatRwf(res.payment.amountRwf)} for ${res.payer.name}.`
      );
      onSuccess();
      onClose();
    } catch (err) {
      toast.error('Payment failed', err instanceof Error ? err.message : 'Unable to record payment.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Record waste fee payment"
      subtitle="Issues a sector receipt and clears overdue pickup holds automatically"
      maxWidth="max-w-md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-[#102A22] dark:text-[#E8F1ED]">Payer account</label>
          <Select
            ariaLabel="Payer account"
            value={payerId}
            onChange={handlePayerChange}
            options={payers.map((p) => ({
              value: p.id,
              label: `${p.name} (${p.zone})`,
            }))}
          />
          {selectedPayer && (
            <p className="mt-1.5 text-xs text-[#7D9188] dark:text-[#9CB2A8]">
              Monthly fee: <span className="font-medium text-[#102A22] dark:text-[#E8F1ED]">{formatRwf(selectedPayer.monthlyFeeRwf)}</span> · Remaining balance:{' '}
              <span className="font-semibold text-[#01402E] dark:text-[#6EE7B7]">{formatRwf(selectedPayer.balanceRwf)}</span>
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#102A22] dark:text-[#E8F1ED]">Amount (RWF)</label>
            <input
              type="number"
              min={500}
              step={500}
              required
              value={amountRwf}
              onChange={(e) => setAmountRwf(e.target.value)}
              className="w-full rounded-md border border-[#E6ECE9] bg-[#F7F9F8] px-3 py-2 text-sm tabular-nums text-[#102A22] focus:border-[#01402E] focus:bg-white focus:outline-none dark:border-[#1E3A2F] dark:bg-[#081510] dark:text-[#E8F1ED]"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#102A22] dark:text-[#E8F1ED]">Method</label>
            <Select
              ariaLabel="Payment method"
              value={method}
              onChange={(v) => setMethod(v as PaymentMethod)}
              options={PAYMENT_METHODS.map((m) => ({ value: m, label: m }))}
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-[#102A22] dark:text-[#E8F1ED]">
            Transaction reference (optional)
          </label>
          <input
            type="text"
            value={reference}
            onChange={(e) => setReference(e.target.value)}
            placeholder="e.g. TXN-904812"
            className="w-full rounded-md border border-[#E6ECE9] bg-[#F7F9F8] px-3 py-2 text-sm text-[#102A22] focus:border-[#01402E] focus:bg-white focus:outline-none dark:border-[#1E3A2F] dark:bg-[#081510] dark:text-[#E8F1ED]"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-[#102A22] dark:text-[#E8F1ED]">Note (optional)</label>
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Paid at Kimironko Sector desk"
            className="w-full rounded-md border border-[#E6ECE9] bg-[#F7F9F8] px-3 py-2 text-sm text-[#102A22] focus:border-[#01402E] focus:bg-white focus:outline-none dark:border-[#1E3A2F] dark:bg-[#081510] dark:text-[#E8F1ED]"
          />
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={saving}>
            Confirm payment
          </Button>
        </div>
      </form>
    </Dialog>
  );
}

