"use client";
import React from "react";
import { cn } from "@/lib/utils";

export const CARD =
  "rounded-xl border border-[#E6ECE9] bg-white shadow-[0_1px_3px_rgba(16,42,34,0.04)] dark:border-[#1E3A2F] dark:bg-[#0D211A]";

/** White card with a title row, used by the hand-built portal pages. */
export function Section({
  title,
  subtitle,
  actions,
  children,
  className,
  flush = false,
}: {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  flush?: boolean;
}) {
  return (
    <section className={cn(CARD, "overflow-hidden", className)}>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E6ECE9] px-5 py-4 dark:border-[#1E3A2F]">
        <div className="min-w-0">
          <h2 className="text-[15px] font-semibold text-[#102A22] dark:text-[#E8F1ED]">{title}</h2>
          {subtitle && <p className="text-[12px] text-[#7D9188]">{subtitle}</p>}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </div>
      <div className={flush ? "" : "p-5"}>{children}</div>
    </section>
  );
}

export type Column<T> = {
  header: string;
  render: (row: T) => React.ReactNode;
  align?: "left" | "right";
  className?: string;
};

/** Table with the dark green header used across the portals. */
export function Table<T>({
  rows,
  columns,
  rowKey,
  empty,
  onRowClick,
}: {
  rows: T[];
  columns: Column<T>[];
  rowKey: (row: T) => string;
  empty?: React.ReactNode;
  onRowClick?: (row: T) => void;
}) {
  if (!rows.length) return <div className="p-5">{empty}</div>;
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-left">
        <thead className="bg-[#01402E] text-white dark:bg-[#013325]">
          <tr>
            {columns.map((column) => (
              <th
                key={column.header}
                scope="col"
                className={cn(
                  "whitespace-nowrap px-4 py-3 text-[11.5px] font-semibold uppercase tracking-wide",
                  column.align === "right" && "text-right",
                )}
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-[#EFF3F1] dark:divide-[#152D24]">
          {rows.map((row) => (
            <tr
              key={rowKey(row)}
              onClick={onRowClick ? () => onRowClick(row) : undefined}
              className={cn(
                "text-[13px] transition-colors hover:bg-[#F7FAF8] dark:hover:bg-[#122B22]",
                onRowClick && "cursor-pointer",
              )}
            >
              {columns.map((column) => (
                <td
                  key={column.header}
                  className={cn(
                    "px-4 py-3 align-middle text-[#3F524A] dark:text-[#C2D3CB]",
                    column.align === "right" && "text-right",
                    column.className,
                  )}
                >
                  {column.render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
