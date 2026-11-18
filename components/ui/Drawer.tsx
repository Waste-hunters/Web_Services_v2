'use client';

import React, { useEffect, useId, useRef } from 'react';
import { motion } from 'framer-motion';
import { X } from 'lucide-react';
import { IconButton } from './IconButton';

export function Drawer({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
  widthClass = 'max-w-[480px]',
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  widthClass?: string;
}) {
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    const focusTimer = window.setTimeout(() => panelRef.current?.focus(), 10);

    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.18 }}
      className="fixed inset-0 z-[75] flex justify-end bg-[#06140F]/45 backdrop-blur-[1px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <motion.div
        ref={panelRef}
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        transition={{ type: 'spring', stiffness: 380, damping: 34 }}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={`flex h-full w-full ${widthClass} flex-col border-l border-[#E5ECE8] bg-white shadow-2xl outline-none dark:border-[#1E3A2F] dark:bg-[#0D211A]`}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#E5ECE8] px-6 py-4 dark:border-[#1E3A2F]">
          <div className="min-w-0">
            <h2 id={titleId} className="truncate text-[16px] font-semibold text-[#102A22] dark:text-[#E8F1ED]">
              {title}
            </h2>
            {subtitle && (
              <p className="mt-0.5 truncate text-[12.5px] text-[#5A6F66] dark:text-[#9CB2A8]">
                {subtitle}
              </p>
            )}
          </div>
          <IconButton label="Close drawer" onClick={onClose} size="sm">
            <X className="h-4 w-4" />
          </IconButton>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>

        {footer && (
          <div className="flex items-center justify-end gap-2.5 border-t border-[#E5ECE8] bg-[#FAFBF9] px-6 py-3.5 dark:border-[#1E3A2F] dark:bg-[#0A1A14]">
            {footer}
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}

