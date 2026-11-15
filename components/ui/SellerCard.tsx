'use client';

import React, { useState } from 'react';
import { ArrowUpRight, Bookmark, BookmarkCheck, Building2, Star } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { SellerAggregate } from '@/types/buyer';

const FACILITY_PHOTOS: Record<string, string[]> = {
  hotel: [
    'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=700&q=80',
  ],
  hospital: [
    'https://images.unsplash.com/photo-1587351021759-3e566b6af7cc?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&w=700&q=80',
  ],
  factory: [
    'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1504917599217-d4dc5ebe6122?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?auto=format&fit=crop&w=700&q=80',
  ],
  office: [
    'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&w=700&q=80',
  ],
  supermarket: [
    'https://images.unsplash.com/photo-1578916171728-46686eac8d58?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1534723452862-4c874018d66d?auto=format&fit=crop&w=700&q=80',
  ],
  food: [
    'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=700&q=80',
  ],
  commercial: [
    'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=700&q=80',
  ],
  default: [
    'https://images.unsplash.com/photo-1541888946425-d0fbb1861593?auto=format&fit=crop&w=700&q=80',
    'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=700&q=80',
  ],
};

function getSellerPhoto(orgType?: string, orgId?: string): string {
  const raw = (orgType || '').toLowerCase();
  let key = 'default';
  if (raw.includes('hotel') || raw.includes('resort') || raw.includes('hospitality')) {
    key = 'hotel';
  } else if (raw.includes('health') || raw.includes('clinic') || raw.includes('medic') || raw.includes('hospital')) {
    key = 'hospital';
  } else if (raw.includes('factory') || raw.includes('manufactur') || raw.includes('industr')) {
    key = 'factory';
  } else if (raw.includes('commercial') || raw.includes('center') || raw.includes('park') || raw.includes('office')) {
    key = 'commercial';
  } else if (raw.includes('supermarket') || raw.includes('hypermarket') || raw.includes('depot') || raw.includes('retail')) {
    key = 'supermarket';
  } else if (raw.includes('agro') || raw.includes('food') || raw.includes('brew') || raw.includes('beverage')) {
    key = 'food';
  }

  const list = FACILITY_PHOTOS[key] || FACILITY_PHOTOS.default;
  let index = 0;
  if (orgId) {
    let hash = 0;
    for (let i = 0; i < orgId.length; i++) {
      hash = (hash << 5) - hash + orgId.charCodeAt(i);
      hash |= 0;
    }
    index = Math.abs(hash) % list.length;
  }
  return list[index] || list[0];
}

export function SellerCard({
  seller,
  isSaved = false,
  onToggleSave,
  onViewProfile,
  onSendInquiry,
}: {
  seller: SellerAggregate;
  isSaved?: boolean;
  onToggleSave?: () => void;
  onViewProfile?: () => void;
  onSendInquiry?: () => void;
}) {
  const [imgError, setImgError] = useState(false);
  const photoUrl = getSellerPhoto(seller.orgType, seller.orgId);

  return (
    <div
      onClick={onViewProfile}
      className="group relative flex flex-col justify-between rounded-xl border border-[#E6ECE9] bg-white overflow-hidden shadow-[0_1px_3px_rgba(16,42,34,0.04)] transition-all duration-200 hover:border-[#10B981]/60 hover:shadow-md cursor-pointer dark:border-[#1E3A2F] dark:bg-[#0D211A]"
    >
      <div>
        {/* Top Facility Photo */}
        <div className="relative h-36 w-full overflow-hidden bg-[#EFF3F1] dark:bg-[#152D24]">
          {/* Permanent graphic backdrop so the card is NEVER empty or blank */}
          <div className="absolute inset-0 bg-gradient-to-br from-[#01402E] via-[#0B4F3B] to-[#126850] flex flex-col items-center justify-center p-4 text-center">
            <Building2 className="h-10 w-10 text-white/35 mb-1" />
            <span className="text-[11px] font-bold tracking-wider text-white/70 uppercase">
              {seller.orgType}
            </span>
          </div>

          {!imgError && (
            <img
              src={photoUrl}
              alt={seller.name}
              onError={() => setImgError(true)}
              loading="lazy"
              className="relative z-1 h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          )}
          <div className="absolute inset-0 z-2 bg-gradient-to-t from-black/55 via-transparent to-black/20 pointer-events-none" />

          {/* Top Badges */}
          <div className="absolute top-2.5 left-2.5 z-3 flex items-center gap-1.5">
            <span className="inline-flex items-center gap-1 rounded-md bg-black/45 backdrop-blur-md px-2 py-0.5 text-[10.5px] font-medium text-white border border-white/15">
              <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" />
              Verified Seller
            </span>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleSave?.();
            }}
            title={isSaved ? 'Remove from saved' : 'Save seller'}
            className={cn(
              'absolute top-2.5 right-2.5 z-3 rounded-full p-1.5 backdrop-blur-md transition-colors border border-white/20',
              isSaved
                ? 'bg-[#01402E] text-[#6EE7B7]'
                : 'bg-black/40 text-white hover:bg-black/60'
            )}
          >
            {isSaved ? <BookmarkCheck className="h-3.5 w-3.5" /> : <Bookmark className="h-3.5 w-3.5" />}
          </button>
        </div>

        {/* Clean, Uncluttered Body */}
        <div className="p-3.5 space-y-2">
          <div>
            <h3 className="font-[family-name:var(--font-outfit)] text-[15px] font-bold text-[#102A22] dark:text-[#E8F1ED] truncate group-hover:text-[#01402E] dark:group-hover:text-[#10B981] transition-colors leading-snug">
              {seller.name}
            </h3>
            <p className="text-[12px] text-[#7D9188] dark:text-[#9CB2A8] truncate mt-0.5 capitalize">
              {seller.orgType} · {seller.sector}
            </p>
          </div>

          {/* Very Few Details: Single Clean Metric Line */}
          <div className="pt-2 border-t border-[#EFF3F1] dark:border-[#173127] flex items-center justify-between text-[12px]">
            <div>
              <span className="text-[10.5px] text-[#7D9188] block">Supply</span>
              <span className="font-mono font-bold text-[#102A22] dark:text-[#E8F1ED]">
                {(seller.monthlyKg / 1000).toFixed(1)} t/mo
              </span>
            </div>

            <div className="text-right">
              <span className="text-[10.5px] text-[#7D9188] block">Price</span>
              <span className="font-mono font-semibold text-[#102A22] dark:text-[#E8F1ED]">
                from {seller.priceMin} <span className="text-[10px] text-[#7D9188]">RWF/kg</span>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Clean Bottom Bar: Link on left, rating on right */}
      <div className="px-3.5 pb-3 pt-2 border-t border-[#EFF3F1] dark:border-[#173127] flex items-center justify-between">
        <span className="text-[12px] font-semibold text-[#01402E] dark:text-[#6EE7B7] inline-flex items-center gap-1 group-hover:underline">
          View Lots &amp; Inquire
          <ArrowUpRight className="h-3.5 w-3.5" />
        </span>
        <span className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-[#102A22] dark:text-[#E8F1ED]">
          <Star className="h-3 w-3 fill-[#EAB308] text-[#EAB308]" />
          {seller.rating.toFixed(1)}
        </span>
      </div>
    </div>
  );
}
