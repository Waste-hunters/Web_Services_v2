'use client';

import React from 'react';
import { Calendar, Clock, DollarSign, Package, Truck, Check, CornerDownRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/Button';

export interface OfferCardProps {
  from: 'buyer' | 'organization' | 'system';
  isCurrentUser: boolean;
  quantityKg: number;
  pricePerKgRwf: number;
  pickupDate?: string;
  pickupWindow?: string;
  transport?: 'buyer' | 'seller';
  note?: string;
  at: string;
  status?: 'pending' | 'countered' | 'accepted' | 'declined';
  canAccept?: boolean;
  canCounter?: boolean;
  onAccept?: () => void;
  onCounter?: () => void;
}

export function OfferCard({
  from,
  isCurrentUser,
  quantityKg,
  pricePerKgRwf,
  pickupDate,
  pickupWindow,
  transport = 'buyer',
  note,
  at,
  status = 'pending',
  canAccept,
  canCounter,
  onAccept,
  onCounter,
}: OfferCardProps) {
  const totalRwf = Math.round(quantityKg * pricePerKgRwf);

  return (
    <div
      className={cn(
        'rounded-xl border p-4 shadow-sm transition-all',
        isCurrentUser
          ? 'border-[#0E7A4F]/25 bg-[#F4FAF6] dark:border-[#10B981]/30 dark:bg-[#092218]'
          : 'border-[#E6ECE9] bg-white dark:border-[#1E3A2F] dark:bg-[#0D211A]'
      )}
    >
      <div className="flex items-center justify-between border-b border-[#E6ECE9] pb-2.5 dark:border-[#1E3A2F]">
        <div className="flex items-center gap-2">
          <span
            className={cn(
              'rounded-md px-2 py-0.5 text-[10.5px] font-bold uppercase tracking-wider',
              from === 'organization'
                ? 'bg-[#EBF2FF] text-[#2563EB] dark:bg-[#2563EB]/20 dark:text-[#93C5FD]'
                : 'bg-[#E6F4EC] text-[#0E7A4F] dark:bg-[#10B981]/20 dark:text-[#6EE7B7]'
            )}
          >
            {from === 'organization' ? 'Seller Counter-Offer' : 'Buyer Offer'}
          </span>
          <span className="text-[11px] text-[#7D9188]">
            {new Date(at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>

        {status === 'accepted' ? (
          <span className="inline-flex items-center gap-1 rounded bg-[#16A34A]/10 px-2 py-0.5 text-[11px] font-semibold text-[#16A34A]">
            <Check className="h-3 w-3" /> Accepted
          </span>
        ) : status === 'countered' ? (
          <span className="rounded bg-[#D97706]/10 px-2 py-0.5 text-[11px] font-semibold text-[#D97706]">
            Superseded by Counter
          </span>
        ) : (
          <span className="rounded bg-[#64748B]/10 px-2 py-0.5 text-[11px] font-semibold text-[#64748B]">
            Pending Review
          </span>
        )}
      </div>

      {note && (
        <p className="mt-2.5 text-[12.5px] leading-relaxed text-[#2D3E36] dark:text-[#D1E0D9]">
          {note}
        </p>
      )}

      {/* Structured Offer Specs Grid */}
      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4 rounded-lg bg-[#FAFBF9] p-2.5 text-[12px] dark:bg-[#081510] border border-[#EFF3F1] dark:border-[#173127]">
        <div>
          <span className="text-[10.5px] text-[#7D9188] uppercase block">Quantity</span>
          <span className="font-mono font-bold text-[#102A22] dark:text-[#E8F1ED]">
            {quantityKg.toLocaleString()} kg
          </span>
        </div>
        <div>
          <span className="text-[10.5px] text-[#7D9188] uppercase block">Unit Price</span>
          <span className="font-mono font-bold text-[#0E7A4F] dark:text-[#6EE7B7]">
            {pricePerKgRwf.toLocaleString()} RWF/kg
          </span>
        </div>
        <div>
          <span className="text-[10.5px] text-[#7D9188] uppercase block">Total Value</span>
          <span className="font-mono font-bold text-[#102A22] dark:text-[#E8F1ED]">
            RWF {totalRwf.toLocaleString()}
          </span>
        </div>
        <div>
          <span className="text-[10.5px] text-[#7D9188] uppercase block">Transport</span>
          <span className="font-medium text-[#102A22] dark:text-[#E8F1ED] capitalize">
            {transport} pickup
          </span>
        </div>
      </div>

      {pickupDate && (
        <div className="mt-2 flex items-center gap-4 text-[11.5px] text-[#5F6F68] dark:text-[#9CB2A8]">
          <span className="inline-flex items-center gap-1">
            <Calendar className="h-3.5 w-3.5 text-[#7D9188]" />
            {new Date(pickupDate).toLocaleDateString(undefined, {
              weekday: 'short',
              day: 'numeric',
              month: 'short',
            })}
          </span>
          {pickupWindow && (
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5 text-[#7D9188]" />
              {pickupWindow}
            </span>
          )}
        </div>
      )}

      {/* Action buttons if this is an offer received by current user */}
      {status === 'pending' && !isCurrentUser && (canAccept || canCounter) && (
        <div className="mt-3.5 flex items-center justify-end gap-2 border-t border-[#EFF3F1] pt-3 dark:border-[#173127]">
          {canCounter && (
            <Button size="sm" variant="outline" onClick={onCounter} leftIcon={<CornerDownRight className="h-3.5 w-3.5" />}>
              Counter-Offer
            </Button>
          )}
          {canAccept && (
            <Button size="sm" variant="primary" onClick={onAccept} leftIcon={<Check className="h-3.5 w-3.5" />}>
              Accept Terms
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

