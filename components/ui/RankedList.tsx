'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowUpRight, Trophy } from 'lucide-react';
import { RatingStars } from '@/components/ui/RatingStars';
import { WasteTypeChip } from '@/components/ui/WasteTypeChip';
import type { SellerAggregate } from '@/types/buyer';

export function RankedList({
  sellers,
  onSelect,
}: {
  sellers: SellerAggregate[];
  onSelect?: (s: SellerAggregate) => void;
}) {
  return (
    <div className="divide-y divide-[#EFF3F1] dark:divide-[#173127]">
      {sellers.map((seller, idx) => {
        const rank = idx + 1;
        const medalColor =
          rank === 1
            ? 'bg-[#FEF3C7] text-[#D97706] dark:bg-[#D97706]/20 dark:text-[#FBBF24]'
            : rank === 2
            ? 'bg-[#F1F5F9] text-[#475569] dark:bg-[#475569]/20 dark:text-[#CBD5E1]'
            : rank === 3
            ? 'bg-[#FED7AA] text-[#C2410C] dark:bg-[#C2410C]/20 dark:text-[#FB923C]'
            : 'bg-[#F5F7F6] text-[#7D9188] dark:bg-[#152D24] dark:text-[#9CB2A8]';

        return (
          <div
            key={seller.orgId}
            onClick={() => onSelect?.(seller)}
            className="flex items-center justify-between gap-3 py-3 transition-colors hover:bg-[#FAFBF9] px-2 rounded-lg cursor-pointer dark:hover:bg-[#0E261E]"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${medalColor}`}
              >
                {rank}
              </span>
              <div className="min-w-0">
                <p className="font-semibold text-[13px] text-[#102A22] dark:text-[#E8F1ED] truncate">
                  {seller.name}
                </p>
                <div className="flex items-center gap-2 text-[11.5px] text-[#7D9188] dark:text-[#9CB2A8]">
                  <span>{seller.sector}</span>
                  <span>·</span>
                  <div className="flex items-center gap-1">
                    <RatingStars rating={seller.rating} size="sm" />
                    <span className="font-mono font-medium">{seller.rating.toFixed(1)}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="text-right shrink-0">
              <p className="font-mono text-[12.5px] font-bold text-[#0E7A4F] dark:text-[#6EE7B7]">
                {(seller.monthlyKg / 1000).toFixed(1)} t/mo
              </p>
              <p className="text-[11px] text-[#7D9188]">
                {seller.listingCount} streams
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

