'use client';

import React from 'react';
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Checkbox } from './Checkbox';
import { Skeleton } from './Skeleton';

export interface ColumnDef<T> {
  id?: string;
  key?: string;
  header: string;
  sortable?: boolean;
  align?: 'left' | 'right';
  widthClass?: string;
  render: (row: T) => React.ReactNode;
}

export function DataTable<T>({
  data,
  columns,
  rowKey,
  loading = false,
  selectable = false,
  selectedIds,
  onToggleSelect,
  onToggleSelectAll,
  sortBy,
  sortDir,
  onSort,
  onRowClick,
  emptyState,
  headerBar,
  footer,
  className,
}: {
  data: T[];
  columns: ColumnDef<T>[];
  rowKey: (row: T) => string;
  loading?: boolean;
  selectable?: boolean;
  selectedIds?: string[];
  onToggleSelect?: (id: string) => void;
  onToggleSelectAll?: (checked: boolean) => void;
  sortBy?: string;
  sortDir?: 'asc' | 'desc';
  onSort?: (columnId: string) => void;
  onRowClick?: (row: T) => void;
  emptyState?: React.ReactNode;
  headerBar?: React.ReactNode;
  footer?: React.ReactNode;
  className?: string;
}) {
  const ids = data.map(rowKey);
  const selectedSet = new Set(selectedIds ?? []);
  const allSelected = ids.length > 0 && ids.every((id) => selectedSet.has(id));
  const someSelected = ids.some((id) => selectedSet.has(id)) && !allSelected;

  if (loading) {
    return (
      <div className={cn('overflow-hidden rounded-xl border border-[#E6ECE9] bg-white dark:border-[#1E3A2F] dark:bg-[#0D211A]', className)}>
        {headerBar}
        <div className="space-y-3 p-4">
          {Array.from({ length: 6 }).map((_, idx) => (
            <Skeleton key={idx} className="h-10 w-full" />
          ))}
        </div>
      </div>
    );
  }

  if (data.length === 0 && emptyState) {
    return (
      <div className={cn('space-y-3', className)}>
        {headerBar && (
          <div className="overflow-hidden rounded-xl border border-[#E6ECE9] bg-white dark:border-[#1E3A2F] dark:bg-[#0D211A]">
            {headerBar}
          </div>
        )}
        <div>{emptyState}</div>
      </div>
    );
  }

  return (
    <div className={cn('overflow-hidden rounded-xl border border-[#E6ECE9] bg-white shadow-[0_1px_3px_rgba(16,42,34,0.04)] dark:border-[#1E3A2F] dark:bg-[#0D211A]', className)}>
      {headerBar}
      <div className="overflow-x-auto overflow-y-hidden">
        <table className="w-full border-collapse text-left">
          <thead className="sticky top-0 z-10 bg-[#01402E] text-white dark:bg-[#013325]">
            <tr>
              {selectable && (
                <th className="w-12 px-4 py-3.5">
                  <Checkbox
                    checked={allSelected}
                    indeterminate={someSelected}
                    ariaLabel="Select all rows on current page"
                    onCheckedChange={(checked) => onToggleSelectAll?.(checked)}
                    className="border-white/80 bg-transparent text-white dark:border-white/80"
                  />
                </th>
              )}
              {columns.map((col, cIdx) => {
                const colKey = col.id ?? col.key ?? `col-${cIdx}`;
                const isSorted = Boolean(col.id && sortBy === col.id);
                return (
                  <th
                    key={colKey}
                    className={cn(
                      'px-4 py-3.5 text-[12.5px] font-medium text-white',
                      col.align === 'right' && 'text-right',
                      col.widthClass
                    )}
                  >
                    {col.sortable && col.id && onSort ? (
                      <button
                        type="button"
                        onClick={() => onSort(col.id!)}
                        className={cn(
                          'inline-flex items-center gap-1.5 text-white hover:text-white/85',
                          col.align === 'right' && 'flex-row-reverse'
                        )}
                      >
                        <span>{col.header}</span>
                        {isSorted ? (
                          sortDir === 'asc' ? (
                            <ArrowUp className="h-3.5 w-3.5 text-[#A7F3D0]" />
                          ) : (
                            <ArrowDown className="h-3.5 w-3.5 text-[#A7F3D0]" />
                          )
                        ) : (
                          <ArrowUpDown className="h-3 w-3 text-white/60" />
                        )}
                      </button>
                    ) : (
                      col.header
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EFF3F1] dark:divide-[#152D24]">
            {data.map((row) => {
              const id = rowKey(row);
              const checked = selectedSet.has(id);
              return (
                <tr
                  key={id}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                  className={cn(
                    'h-[54px] text-[13px] transition-colors',
                    onRowClick && 'cursor-pointer',
                    checked
                      ? 'bg-[#E6F4EE]/70 dark:bg-[#10B981]/15'
                      : 'odd:bg-white even:bg-[#F8FAF9] hover:bg-[#EDF5F1] dark:odd:bg-[#0D211A] dark:even:bg-[#0A1A14] dark:hover:bg-[#122B22]/70'
                  )}
                >
                  {selectable && (
                    <td className="px-4 py-2" onClick={(e) => e.stopPropagation()}>
                      <Checkbox
                        checked={checked}
                        ariaLabel={`Select row ${id}`}
                        onCheckedChange={() => onToggleSelect?.(id)}
                      />
                    </td>
                  )}
                  {columns.map((col, cIdx) => (
                    <td
                      key={col.id ?? col.key ?? `td-${cIdx}`}
                      className={cn(
                        'px-4 py-2.5 text-[#102A22] dark:text-[#E8F1ED]',
                        col.align === 'right' && 'text-right'
                      )}
                    >
                      {col.render(row)}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {footer}
    </div>
  );
}

