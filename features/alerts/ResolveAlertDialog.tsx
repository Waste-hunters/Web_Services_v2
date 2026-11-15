'use client';

import React, { useEffect, useState } from 'react';
import type { Alert } from '@/types/admin';
import { resolveAlert } from '@/lib/api/alerts';
import { Dialog } from '@/components/ui/Dialog';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/providers/ToastProvider';

export function ResolveAlertDialog({
  open,
  onClose,
  alert,
  onResolved,
}: {
  open: boolean;
  onClose: () => void;
  alert: Alert | null;
  onResolved?: () => void;
}) {
  const { success, error: toastError } = useToast();
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return undefined;
    let cancelled = false;
    Promise.resolve().then(() => {
      if (!cancelled) setNote('');
    });
    return () => {
      cancelled = true;
    };
  }, [open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!alert) return;
    setSubmitting(true);
    try {
      await resolveAlert(alert.id, note);
      success('Alert resolved', alert.title);
      onResolved?.();
      onClose();
    } catch (err) {
      toastError('Could not resolve alert', err instanceof Error ? err.message : undefined);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Resolve System Alert"
      subtitle={alert?.title}
      maxWidth="max-w-md"
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" form="resolve-alert-form" loading={submitting}>
            Mark Resolved
          </Button>
        </>
      }
    >
      <form id="resolve-alert-form" onSubmit={(e) => void handleSubmit(e)} className="space-y-3">
        <p className="text-[13px] text-[#5A6F66] dark:text-[#9CB2A8]">
          Optionally record what action resolved this alert for the operational audit log.
        </p>
        <div className="space-y-1.5">
          <label className="block text-[12.5px] font-medium text-[#102A22] dark:text-[#E8F1ED]">
            Resolution note
          </label>
          <textarea
            rows={3}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="e.g. Dispatched collection truck from Nyarugenge depot; bin emptied and telemetry normal."
            className="w-full rounded-lg border border-[#E5ECE8] bg-white px-3 py-2 text-[13px] focus:border-[#0E7A4F] focus:outline-none dark:border-[#1E3A2F] dark:bg-[#0D211A]"
          />
        </div>
      </form>
    </Dialog>
  );
}

