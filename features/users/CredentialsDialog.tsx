'use client';

import React, { useState } from 'react';
import { Check, Copy, KeyRound, ShieldAlert } from 'lucide-react';
import { Dialog } from '@/components/ui/Dialog';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/providers/ToastProvider';

export function CredentialsDialog({
  open,
  onClose,
  title = 'Generated Account Credentials',
  subtitle = 'Share this one-time temporary password securely with the user.',
  email,
  password,
  mustChangePassword = true,
}: {
  open: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  email: string;
  password: string;
  mustChangePassword?: boolean;
}) {
  const { success } = useToast();
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const text = `Email: ${email}\nTemporary Password: ${password}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      success('Copied credentials to clipboard');
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      success('Select and copy credentials manually');
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={title}
      subtitle={subtitle}
      maxWidth="max-w-md"
      footer={
        <>
          <Button variant="outline" onClick={() => void handleCopy()} leftIcon={copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}>
            {copied ? 'Copied' : 'Copy credentials'}
          </Button>
          <Button onClick={onClose}>Done</Button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="space-y-3 rounded-xl border border-[#E5ECE8] bg-[#FAFBF9] p-4 dark:border-[#1E3A2F] dark:bg-[#0A1A14]">
          <div>
            <p className="text-[11.5px] font-medium uppercase tracking-wider text-[#7D9188]">
              Sign-in email
            </p>
            <p className="mt-0.5 font-mono text-[13.5px] font-semibold text-[#102A22] dark:text-[#E8F1ED]">
              {email}
            </p>
          </div>
          <div className="border-t border-[#E5ECE8] pt-3 dark:border-[#1E3A2F]">
            <p className="flex items-center gap-1.5 text-[11.5px] font-medium uppercase tracking-wider text-[#7D9188]">
              <KeyRound className="h-3.5 w-3.5" />
              Temporary password
            </p>
            <p className="mt-1 select-all rounded-lg border border-[#DCE5DF] bg-white px-3 py-2 font-mono text-[14px] font-bold tracking-wide text-[#0E7A4F] dark:border-[#1E3A2F] dark:bg-[#0D211A] dark:text-[#6EE7B7]">
              {password}
            </p>
          </div>
        </div>

        {mustChangePassword && (
          <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-[12.5px] text-amber-900 dark:border-amber-800/50 dark:bg-amber-950/30 dark:text-amber-200">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
            <span>
              The user will be required to set a new password immediately after their first sign-in.
            </span>
          </div>
        )}
      </div>
    </Dialog>
  );
}

