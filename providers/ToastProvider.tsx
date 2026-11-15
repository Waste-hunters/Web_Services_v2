'use client';

import React, { createContext, useCallback, useContext, useState } from 'react';
import { CheckCircle2, AlertTriangle, Info, X, XCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

export type ToastVariant = 'success' | 'error' | 'warning' | 'info';

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  variant: ToastVariant;
  actionLabel?: string;
  onAction?: () => void;
}

interface ToastContextValue {
  toast: (options: Omit<ToastItem, 'id' | 'variant'> & { variant?: ToastVariant }) => void;
  success: (title: string, description?: string) => void;
  error: (title: string, description?: string) => void;
  warning: (title: string, description?: string) => void;
  info: (title: string, description?: string) => void;
  dismiss: (id: string) => void;
}

const ToastContext = createContext<ToastContextValue>({
  toast: () => {},
  success: () => {},
  error: () => {},
  warning: () => {},
  info: () => {},
  dismiss: () => {},
});

const VARIANT_STYLES: Record<ToastVariant, string> = {
  success: 'border-emerald-200 bg-white text-[#102A22] dark:border-emerald-800/60 dark:bg-[#0D211A] dark:text-[#E8F1ED]',
  error: 'border-red-200 bg-white text-[#102A22] dark:border-red-800/60 dark:bg-[#0D211A] dark:text-[#E8F1ED]',
  warning: 'border-amber-200 bg-white text-[#102A22] dark:border-amber-800/60 dark:bg-[#0D211A] dark:text-[#E8F1ED]',
  info: 'border-[#DCE5DF] bg-white text-[#102A22] dark:border-[#1E3A2F] dark:bg-[#0D211A] dark:text-[#E8F1ED]',
};

const ICON_COLOR: Record<ToastVariant, string> = {
  success: 'text-[#01402E]',
  error: 'text-[#DC2626]',
  warning: 'text-[#D97706]',
  info: 'text-[#0284C7]',
};

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: string) => {
    setItems((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toast = useCallback(
    (options: Omit<ToastItem, 'id' | 'variant'> & { variant?: ToastVariant }) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const entry: ToastItem = {
        id,
        title: options.title,
        description: options.description,
        variant: options.variant ?? 'info',
        actionLabel: options.actionLabel,
        onAction: options.onAction,
      };
      setItems((prev) => [entry, ...prev].slice(0, 5));
      window.setTimeout(() => dismiss(id), 4500);
    },
    [dismiss]
  );

  const success = useCallback(
    (title: string, description?: string) => toast({ title, description, variant: 'success' }),
    [toast]
  );
  const error = useCallback(
    (title: string, description?: string) => toast({ title, description, variant: 'error' }),
    [toast]
  );
  const warning = useCallback(
    (title: string, description?: string) => toast({ title, description, variant: 'warning' }),
    [toast]
  );
  const info = useCallback(
    (title: string, description?: string) => toast({ title, description, variant: 'info' }),
    [toast]
  );

  return (
    <ToastContext.Provider value={{ toast, success, error, warning, info, dismiss }}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="true"
        className="pointer-events-none fixed bottom-4 right-4 z-[90] flex w-full max-w-sm flex-col gap-2 px-4 sm:px-0"
      >
        {items.map((item) => {
          const Icon =
            item.variant === 'success'
              ? CheckCircle2
              : item.variant === 'error'
                ? XCircle
                : item.variant === 'warning'
                  ? AlertTriangle
                  : Info;

          return (
            <div
              key={item.id}
              role="status"
              className={cn(
                'pointer-events-auto flex items-start gap-3 rounded-xl border p-3.5 shadow-lg transition-all',
                VARIANT_STYLES[item.variant]
              )}
            >
              <Icon className={cn('mt-0.5 h-4 w-4 shrink-0', ICON_COLOR[item.variant])} aria-hidden="true" />
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-semibold leading-5">{item.title}</p>
                {item.description && (
                  <p className="mt-0.5 text-[12px] leading-4 text-[#5A6F66] dark:text-[#9CB2A8]">
                    {item.description}
                  </p>
                )}
                {item.actionLabel && item.onAction && (
                  <button
                    type="button"
                    onClick={() => {
                      item.onAction?.();
                      dismiss(item.id);
                    }}
                    className="mt-2 text-[12px] font-semibold text-[#01402E] hover:underline dark:text-[#6EE7B7]"
                  >
                    {item.actionLabel}
                  </button>
                )}
              </div>
              <button
                type="button"
                onClick={() => dismiss(item.id)}
                aria-label="Dismiss notification"
                className="rounded-lg p-1 text-[#7D9188] hover:bg-[#F5F7F6] hover:text-[#102A22] dark:hover:bg-[#163026] dark:hover:text-[#E8F1ED]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  return useContext(ToastContext);
}

