'use client';

import React from 'react';
import { Package, MessageSquare, Eye, PauseCircle, PlayCircle } from 'lucide-react';
import type { Listing, ListingStatus } from '@/types/organization';
import { WasteTypeChip } from './WasteTypeChip';

export interface ListingCardProps {
  listing: Listing;
  inquiriesCount?: number;
  hasUnreadInquiries?: boolean;
  onSelect?: () => void;
  onEdit?: () => void;
  onToggleStatus?: (nextStatus: ListingStatus) => void;
  className?: string;
}

export const LISTING_STATUS_CONFIG: Record<
  ListingStatus,
  { label: string; tone: 'neutral' | 'green' | 'amber' | 'blue' | 'red' }
> = {
  draft: { label: 'Draft', tone: 'neutral' },
  active: { label: 'Active', tone: 'green' },
  paused: { label: 'Paused', tone: 'amber' },
  sold_out: { label: 'Sold Out', tone: 'blue' },
  expired: { label: 'Expired', tone: 'amber' },
  closed: { label: 'Closed', tone: 'neutral' },
};

const DEFAULT_STREAM_PHOTOS: Record<string, string> = {
  plastic: 'https://images.unsplash.com/photo-1530587191325-3db32d826c18?auto=format&fit=crop&w=800&q=80',
  paper: 'https://images.unsplash.com/photo-1589939705384-5185137a7f0f?auto=format&fit=crop&w=800&q=80',
  glass: 'https://images.unsplash.com/photo-1516594798947-e65505dbb29d?auto=format&fit=crop&w=800&q=80',
  metal: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=800&q=80',
  organic: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=800&q=80',
  ewaste: 'https://images.unsplash.com/photo-1597733336794-12d05021d510?auto=format&fit=crop&w=800&q=80',
  hazardous: 'https://images.unsplash.com/photo-1582408921715-18e7806365c1?auto=format&fit=crop&w=800&q=80',
};

export function ListingCard({
  listing,
  inquiriesCount = 0,
  hasUnreadInquiries = false,
  onSelect,
  onEdit,
  onToggleStatus,
  className = '',
}: ListingCardProps) {
  if (!listing) return null;

  const statusCfg = LISTING_STATUS_CONFIG[listing.status] ?? { label: 'Active', tone: 'green' };
  const rawPhoto = listing.photos?.[0];
  const coverPhoto =
    rawPhoto && rawPhoto.startsWith('http')
      ? rawPhoto
      : DEFAULT_STREAM_PHOTOS[listing.wasteType] ?? DEFAULT_STREAM_PHOTOS.plastic;

  const availableKg = Number(listing.availableKg ?? listing.volumeKg ?? 0);
  const pricePerKg = Number(listing.pricePerKg ?? listing.pricePerKgRwf ?? 0);
  const minOrderKg = Number(listing.minOrderKg ?? 0);
  const totalValue = Math.round(availableKg * pricePerKg);
  const subtype = listing.materialSubtype ?? listing.subtype ?? 'Sorted Secondary Material';
  const grade = listing.materialGrade ?? listing.grade ?? 'Clean';

  const statusToneClasses = {
    neutral: 'bg-[#94A09A]/20 text-[#5F6F68] border-[#94A09A]/30 dark:text-[#9CB2A8]',
    green: 'bg-[#16A34A]/15 text-[#16A34A] border-[#16A34A]/30 dark:text-[#4ADE80]',
    amber: 'bg-[#D97706]/15 text-[#D97706] border-[#D97706]/30 dark:text-[#FBBF24]',
    blue: 'bg-[#2563EB]/15 text-[#2563EB] border-[#2563EB]/30 dark:text-[#60A5FA]',
    red: 'bg-[#DC2626]/15 text-[#DC2626] border-[#DC2626]/30 dark:text-[#F87171]',
  }[statusCfg.tone] ?? 'bg-[#94A09A]/20 text-[#5F6F68] border-[#94A09A]/30';

  return (
    <div
      onClick={onSelect}
      className={`group relative flex flex-col justify-between overflow-hidden rounded-xl border border-[#E6ECE9] bg-white shadow-[0_1px_3px_rgba(16,42,34,0.04)] transition-all duration-200 hover:border-[#01402E]/40 hover:shadow-[0_4px_16px_rgba(16,42,34,0.08)] dark:border-[#1E3A2F] dark:bg-[#0D211A] ${
        onSelect ? 'cursor-pointer' : ''
      } ${className}`}
    >
      <div>
        {/* Thumbnail / Header */}
        <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#F7FAF8] dark:bg-[#081510]">
          {coverPhoto ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={coverPhoto}
              alt={listing.title}
              onError={(e) => {
                const target = e.currentTarget;
                const fallback = DEFAULT_STREAM_PHOTOS[listing.wasteType] || DEFAULT_STREAM_PHOTOS.plastic;
                if (target.src !== fallback) {
                  target.src = fallback;
                }
              }}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-[#7D9188]">
              <Package className="h-10 w-10 opacity-40" />
            </div>
          )}

          {/* Status pill overlay */}
          <div className="absolute left-2.5 top-2.5">
            <span
              className={`rounded-full border px-2.5 py-0.5 text-[10.5px] font-semibold backdrop-blur-md ${statusToneClasses}`}
            >
              {statusCfg.label}
            </span>
          </div>

          {/* Inquiries badge overlay */}
          {inquiriesCount > 0 && (
            <div className="absolute right-2.5 top-2.5">
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold backdrop-blur-md ${
                  hasUnreadInquiries
                    ? 'bg-[#01402E] text-white shadow-sm'
                    : 'bg-black/70 text-white'
                }`}
              >
                <MessageSquare className="h-3 w-3" />
                {inquiriesCount} {inquiriesCount === 1 ? 'inquiry' : 'inquiries'}
              </span>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="p-4">
          <div className="mb-2 flex items-center justify-between gap-2">
            <WasteTypeChip type={listing.wasteType} size="sm" />
            <span className="text-[11px] font-medium text-[#7D9188] capitalize dark:text-[#9CB2A8]">
              {grade} Grade
            </span>
          </div>

          <h4 className="line-clamp-1 font-[family-name:var(--font-outfit)] text-[14.5px] font-bold text-[#102A22] transition-colors group-hover:text-[#01402E] dark:text-[#E8F1ED] dark:group-hover:text-[#10B981]">
            {listing.title}
          </h4>
          <p className="mt-0.5 line-clamp-1 text-[12px] text-[#5F6F68] dark:text-[#9CB2A8]">
            {subtype} · Min. order {minOrderKg.toLocaleString()} kg
          </p>

          {/* Pricing grid */}
          <div className="mt-3.5 grid grid-cols-2 gap-2 rounded-lg border border-[#E6ECE9] bg-[#FAFBF9] p-2.5 dark:border-[#1E3A2F] dark:bg-[#081510]">
            <div>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-[#7D9188] dark:text-[#9CB2A8]">
                Available Lot
              </span>
              <p className="font-mono text-[13.5px] font-bold text-[#102A22] dark:text-[#E8F1ED]">
                {availableKg.toLocaleString()} kg
              </p>
            </div>
            <div className="text-right">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-[#7D9188] dark:text-[#9CB2A8]">
                Unit Price
              </span>
              <p className="font-mono text-[13.5px] font-bold text-[#01402E] dark:text-[#6EE7B7]">
                {pricePerKg.toLocaleString()} RWF/kg
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Footer bar */}
      <div
        className="flex items-center justify-between border-t border-[#EFF3F1] px-4 py-2.5 text-[11.5px] text-[#7D9188] dark:border-[#173127] dark:text-[#9CB2A8]"
        onClick={(e) => e.stopPropagation()}
      >
        <span className="font-medium">
          Est. Value:{' '}
          <strong className="font-mono text-[#102A22] dark:text-[#E8F1ED]">
            {totalValue.toLocaleString()} RWF
          </strong>
        </span>

        <div className="flex items-center gap-1">
          {onEdit && (
            <button
              type="button"
              onClick={onEdit}
              className="rounded-md p-1.5 text-[#5F6F68] transition-colors hover:bg-[#F7FAF8] hover:text-[#01402E] dark:text-[#9CB2A8] dark:hover:bg-[#1E3A2F] dark:hover:text-[#E8F1ED]"
              title="View listing details"
            >
              <Eye className="h-4 w-4" />
            </button>
          )}

          {onToggleStatus && listing.status === 'active' && (
            <button
              type="button"
              onClick={() => onToggleStatus('paused')}
              className="rounded-md p-1.5 text-[#D97706] transition-colors hover:bg-[#FEF3C7]/60 dark:hover:bg-[#D97706]/20"
              title="Pause listing"
            >
              <PauseCircle className="h-4 w-4" />
            </button>
          )}

          {onToggleStatus && listing.status === 'paused' && (
            <button
              type="button"
              onClick={() => onToggleStatus('active')}
              className="rounded-md p-1.5 text-[#01402E] transition-colors hover:bg-[#E6F4EC] dark:text-[#6EE7B7] dark:hover:bg-[#01402E]/30"
              title="Activate listing"
            >
              <PlayCircle className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
