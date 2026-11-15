'use client';

import React, { useState } from 'react';
import { Dialog } from '@/components/ui/Dialog';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { sendPaymentReminders } from '@/lib/api/district/payers';
import { useToast } from '@/providers/ToastProvider';
import type { DistrictPayer } from '@/types/district';

export function SendReminderDialog({
  open,
  onClose,
  targetPayers,
  onSuccess,
}: {
  open: boolean;
  onClose: () => void;
  targetPayers: DistrictPayer[];
  onSuccess: () => void;
}) {
  const toast = useToast();
  const [channel, setChannel] = useState<'SMS' | 'Email' | 'SMS + Email'>('SMS');
  const [message, setMessage] = useState(
    'Dear resident, kindly clear your Kimironko Sector waste collection fee for Nov 2026 via MoMo Pay to avoid service hold.'
  );
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    try {
      const res = await sendPaymentReminders({
        payerIds: targetPayers.map((p) => p.id),
        channel,
        message,
      });
      toast.success(
        'Reminders dispatched',
        `Sent via ${channel} to ${res.sentCount} payer${res.sentCount > 1 ? 's' : ''}.`
      );
      onSuccess();
      onClose();
    } catch (err) {
      toast.error('Dispatch failed', err instanceof Error ? err.message : 'Unable to send reminders.');
    } finally {
      setSending(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Send payment reminder"
      subtitle={`Target: ${targetPayers.length} ${targetPayers.length === 1 ? 'payer' : 'payers'}`}
      maxWidth="max-w-md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-[#102A22] dark:text-[#E8F1ED]">Delivery channel</label>
          <Select
            ariaLabel="Delivery channel"
            value={channel}
            onChange={(v) => setChannel(v as 'SMS' | 'Email' | 'SMS + Email')}
            options={[
              { value: 'SMS', label: 'SMS Gateway' },
              { value: 'Email', label: 'Email' },
              { value: 'SMS + Email', label: 'SMS + Email' },
            ]}
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-[#102A22] dark:text-[#E8F1ED]">Message template</label>
          <textarea
            rows={4}
            required
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="w-full rounded-md border border-[#E6ECE9] bg-[#F7F9F8] p-3 text-sm text-[#102A22] focus:border-[#01402E] focus:bg-white focus:outline-none dark:border-[#1E3A2F] dark:bg-[#081510] dark:text-[#E8F1ED]"
          />
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={sending}>
            Send reminder{targetPayers.length > 1 ? 's' : ''}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}

