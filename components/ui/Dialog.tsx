'use client';

import React, { useEffect, useId, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { IconButton } from './IconButton';
import { Button } from './Button';

export function Dialog({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
  maxWidth = 'max-w-lg',
  dirty = false,
  unsavedCopy = {
    title: 'Unsaved changes',
    body: 'You have unsaved changes. Are you sure you want to close?',
    keep: 'Keep editing',
    discard: 'Discard changes',
  },
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  maxWidth?: string;
  dirty?: boolean;
  unsavedCopy?: { title: string; body: string; keep: string; discard: string };
}) {
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const [confirmDiscard, setConfirmDiscard] = useState(false);

  const attemptClose = () => {
    if (dirty) {
      setConfirmDiscard(true);
    } else {
      setConfirmDiscard(false);
      onClose();
    }
  };

  useEffect(() => {
    if (!open) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        if (confirmDiscard) {
          setConfirmDiscard(false);
        } else if (dirty) {
          setConfirmDiscard(true);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    const focusTimer = window.setTimeout(() => {
      panelRef.current?.focus();
    }, 10);

    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, dirty, confirmDiscard, onClose]);

  if (!open) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.16 }}
      className="fixed inset-0 z-[80] flex items-center justify-center bg-[#06140F]/50 p-4 backdrop-blur-[2px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) attemptClose();
      }}
    >
      <motion.div
        ref={panelRef}
        initial={{ opacity: 0, scale: 0.96, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 420, damping: 30 }}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={cn(
          'relative flex max-h-[90vh] w-full flex-col overflow-hidden rounded-2xl border border-[#E5ECE8] bg-white shadow-2xl outline-none dark:border-[#1E3A2F] dark:bg-[#0D211A]',
          maxWidth
        )}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#E5ECE8] px-6 py-4 dark:border-[#1E3A2F]">
          <div className="min-w-0">
            <h2 id={titleId} className="text-[16px] font-semibold text-[#102A22] dark:text-[#E8F1ED]">
              {title}
            </h2>
            {subtitle && (
              <p className="mt-0.5 text-[12.5px] text-[#5A6F66] dark:text-[#9CB2A8]">{subtitle}</p>
            )}
          </div>
          <IconButton label="Close dialog" onClick={attemptClose} size="sm">
            <X className="h-4 w-4" />
          </IconButton>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>

        {footer && (
          <div className="flex items-center justify-end gap-2.5 border-t border-[#E5ECE8] bg-[#FAFBF9] px-6 py-3.5 dark:border-[#1E3A2F] dark:bg-[#0A1A14]">
            {footer}
          </div>
        )}

        {confirmDiscard && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-[#06140F]/55 p-6">
            <div className="w-full max-w-sm rounded-xl border border-[#E5ECE8] bg-white p-5 shadow-xl dark:border-[#1E3A2F] dark:bg-[#0D211A]">
              <h3 className="text-[15px] font-semibold text-[#102A22] dark:text-[#E8F1ED]">
                {unsavedCopy.title}
              </h3>
              <p className="mt-1.5 text-[13px] text-[#5A6F66] dark:text-[#9CB2A8]">
                {unsavedCopy.body}
              </p>
              <div className="mt-4 flex justify-end gap-2">
                <Button variant="outline" size="sm" onClick={() => setConfirmDiscard(false)}>
                  {unsavedCopy.keep}
                </Button>
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => {
                    setConfirmDiscard(false);
                    onClose();
                  }}
                >
                  {unsavedCopy.discard}
                </Button>
              </div>
            </div>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}

