'use client';

import React from 'react';
import { Inbox } from 'lucide-react';
import { Button } from './Button';

export function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  onAction,
}: {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#DCE5DF] bg-[#FAFBF9] px-6 py-12 text-center dark:border-[#1E3A2F] dark:bg-[#0A1A14]">
      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-[#E6F0EC] text-[#01402E] dark:bg-[#123326] dark:text-[#6EE7B7]">
        {icon ?? <Inbox className="h-5 w-5" aria-hidden="true" />}
      </div>
      <h3 className="text-[14px] font-semibold text-[#102A22] dark:text-[#E8F1ED]">{title}</h3>
      {description && (
        <p className="mt-1 max-w-sm text-[12.5px] text-[#5A6F66] dark:text-[#9CB2A8]">{description}</p>
      )}
      {actionLabel && onAction && (
        <Button variant="outline" size="sm" onClick={onAction} className="mt-4">
          {actionLabel}
        </Button>
      )}
    </div>
  );
}

