'use client';

import React from 'react';
import { cn } from '@/lib/utils';

export interface TabOption<T extends string> {
  id?: T;
  value?: T;
  label: string;
  count?: number;
}

export function Tabs<T extends string>({
  tabs,
  items,
  activeTab,
  value,
  onChange,
  orientation = 'horizontal',
  className,
}: {
  tabs?: readonly TabOption<T>[];
  items?: readonly TabOption<T>[];
  activeTab?: T;
  value?: T;
  onChange: (id: T) => void;
  orientation?: 'horizontal' | 'vertical';
  className?: string;
}) {
  const tabList = (tabs ?? items ?? []) as readonly TabOption<T>[];
  const currentTab = activeTab ?? value;

  if (orientation === 'vertical') {
    return (
      <nav aria-label="Tabs" className={cn('flex flex-col gap-1', className)}>
        {tabList.map((tab, idx) => {
          const tabKey = (tab.id ?? tab.value ?? String(idx)) as T;
          const active = tabKey === currentTab;
          return (
            <button
              key={tabKey}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onChange(tabKey)}
              className={cn(
                'flex items-center justify-between rounded-lg px-3 py-2 text-left text-[13px] font-medium transition-colors',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#01402E]/50',
                active
                  ? 'bg-[#E6F0EC] text-[#01402E] dark:bg-[#10B981]/15 dark:text-[#6EE7B7]'
                  : 'text-[#5A6F66] hover:bg-[#F5F7F6] hover:text-[#102A22] dark:text-[#9CB2A8] dark:hover:bg-[#122B22]'
              )}
            >
              <span>{tab.label}</span>
              {typeof tab.count === 'number' && (
                <span className="tabular-nums rounded-full bg-white/80 px-2 py-0.5 text-[11px] font-semibold text-[#5A6F66] dark:bg-[#0D211A] dark:text-[#9CB2A8]">
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </nav>
    );
  }

  return (
    <div
      role="tablist"
      className={cn(
        'flex items-center gap-1 overflow-x-auto overflow-y-hidden border-b border-[#E5ECE8] [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden dark:border-[#1E3A2F]',
        className
      )}
    >
      {tabList.map((tab, idx) => {
        const tabKey = (tab.id ?? tab.value ?? String(idx)) as T;
        const active = tabKey === currentTab;
        return (
          <button
            key={tabKey}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(tabKey)}
            className={cn(
              'relative -mb-px flex items-center gap-2 border-b-2 px-3.5 py-2.5 text-[13px] font-medium transition-colors whitespace-nowrap',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#01402E]/50',
              active
                ? 'border-[#01402E] text-[#01402E] dark:border-[#10B981] dark:text-[#6EE7B7]'
                : 'border-transparent text-[#5A6F66] hover:text-[#102A22] dark:text-[#9CB2A8] dark:hover:text-[#E8F1ED]'
            )}
          >
            <span>{tab.label}</span>
            {typeof tab.count === 'number' && (
              <span
                className={cn(
                  'tabular-nums rounded-full px-1.5 py-0.5 text-[11px] font-semibold',
                  active
                    ? 'bg-[#E6F0EC] text-[#01402E] dark:bg-[#10B981]/20 dark:text-[#6EE7B7]'
                    : 'bg-[#F0F5F2] text-[#5A6F66] dark:bg-[#122B22] dark:text-[#9CB2A8]'
                )}
              >
                {tab.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
