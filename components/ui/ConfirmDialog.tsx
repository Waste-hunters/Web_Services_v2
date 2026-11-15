'use client';

import React, { useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import { Dialog } from './Dialog';
import { Button } from './Button';
import { Input } from './Input';

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  tone = 'danger',
  requireMatchText,
  requireMatchLabel,
  loading = false,
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void | Promise<void>;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: 'danger' | 'primary';
  requireMatchText?: string;
  requireMatchLabel?: string;
  loading?: boolean;
}) {
  const [typed, setTyped] = useState('');

  const handleClose = () => {
    setTyped('');
    onClose();
  };

  const handleConfirm = async () => {
    await onConfirm();
    setTyped('');
  };

  const canConfirm = !requireMatchText || typed.trim() === requireMatchText.trim();

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      title={title}
      maxWidth="max-w-md"
      footer={
        <>
          <Button variant="outline" onClick={handleClose} disabled={loading}>
            {cancelLabel}
          </Button>
          <Button
            variant={tone === 'danger' ? 'danger' : 'primary'}
            onClick={() => void handleConfirm()}
            disabled={!canConfirm}
            loading={loading}
          >
            {confirmLabel}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="flex items-start gap-3">
          {tone === 'danger' && (
            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-red-50 text-[#DC2626] dark:bg-red-950/50 dark:text-red-400">
              <AlertTriangle className="h-4 w-4" aria-hidden="true" />
            </span>
          )}
          <p className="text-[13.5px] leading-6 text-[#5A6F66] dark:text-[#9CB2A8]">{description}</p>
        </div>
        {requireMatchText && (
          <Input
            label={requireMatchLabel ?? `Type "${requireMatchText}" to confirm`}
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            placeholder={requireMatchText}
            autoComplete="off"
          />
        )}
      </div>
    </Dialog>
  );
}

