'use client';

import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useI18n } from '@/providers/I18nProvider';

export function Pagination({
  page,
  pageSize,
  total,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = [10, 25, 50],
}: {
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
  onPageSizeChange?: (pageSize: number) => void;
  pageSizeOptions?: number[];
}) {
  const { t } = useI18n();
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(total, page * pageSize);

  const pages: number[] = [];
  const start = Math.max(1, page - 2);
  const end = Math.min(totalPages, start + 4);
  for (let p = Math.max(1, end - 4); p <= end; p++) {
    pages.push(p);
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E5ECE8] px-4 py-3 text-[12.5px] text-[#5A6F66] dark:border-[#1E3A2F] dark:text-[#9CB2A8]">
      <div className="flex items-center gap-3">
        <span className="tabular-nums">
          {t('common.showingRange', { from, to, total })}
        </span>
        {onPageSizeChange && (
          <label className="flex items-center gap-1.5">
            <span>{t('common.perPage')}:</span>
            <select
              value={pageSize}
              onChange={(e) => onPageSizeChange(Number(e.target.value))}
              aria-label={t('common.perPage')}
              className="h-7 rounded-md border border-[#E5ECE8] bg-white px-2 text-[12px] text-[#102A22] dark:border-[#1E3A2F] dark:bg-[#0D211A] dark:text-[#E8F1ED]"
            >
              {pageSizeOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => onPageChange(Math.max(1, page - 1))}
          disabled={page <= 1}
          aria-label={t('common.previous')}
          className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#E5ECE8] px-2.5 text-[12px] font-medium text-[#102A22] hover:bg-[#F5F7F6] disabled:pointer-events-none disabled:opacity-45 dark:border-[#1E3A2F] dark:text-[#E8F1ED] dark:hover:bg-[#122B22]"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">{t('common.previous')}</span>
        </button>

        {pages.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => onPageChange(p)}
            aria-current={p === page ? 'page' : undefined}
            className={cn(
              'tabular-nums inline-flex h-8 min-w-8 items-center justify-center rounded-lg px-2 text-[12px] font-medium transition-colors',
              p === page
                ? 'bg-[#01402E] text-white dark:bg-[#10B981] dark:text-[#042419]'
                : 'text-[#5A6F66] hover:bg-[#F5F7F6] dark:text-[#9CB2A8] dark:hover:bg-[#122B22]'
            )}
          >
            {p}
          </button>
        ))}

        <button
          type="button"
          onClick={() => onPageChange(Math.min(totalPages, page + 1))}
          disabled={page >= totalPages}
          aria-label={t('common.next')}
          className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#E5ECE8] px-2.5 text-[12px] font-medium text-[#102A22] hover:bg-[#F5F7F6] disabled:pointer-events-none disabled:opacity-45 dark:border-[#1E3A2F] dark:text-[#E8F1ED] dark:hover:bg-[#122B22]"
        >
          <span className="hidden sm:inline">{t('common.next')}</span>
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

