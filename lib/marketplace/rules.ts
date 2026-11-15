import type { Buyer } from '@/types/buyer';
import type { Listing, Inquiry, Sale } from '@/types/organization';

export function canBuyerInquire(buyer: Buyer | null | undefined, listing: Listing): {
  allowed: boolean;
  reason?: string;
} {
  if (!buyer) {
    return { allowed: false, reason: 'You must be signed in as a buyer to send inquiries.' };
  }
  if (buyer.verification !== 'verified') {
    return {
      allowed: false,
      reason: 'Your buyer account is pending verification by municipal administration. Inquiries are locked until approved.',
    };
  }
  if (listing.status !== 'active') {
    return { allowed: false, reason: 'This listing is no longer actively accepting offers.' };
  }
  if (listing.wasteType === 'ewaste' && !buyer.ewasteLicensed) {
    return {
      allowed: false,
      reason: 'Purchasing electronic waste (e-waste) requires an official REMA Environmental Recycler License. Please submit your license in Settings.',
    };
  }
  return { allowed: true };
}

export function canBuyerCounter(inquiry: Inquiry): boolean {
  return inquiry.status === 'responded' || inquiry.status === 'pending';
}

export function canBuyerAccept(inquiry: Inquiry): boolean {
  return inquiry.status === 'responded';
}

export function canBuyerWithdraw(inquiry: Inquiry): boolean {
  return inquiry.status === 'pending' || inquiry.status === 'responded';
}

export function canRateSeller(sale: Sale, hasExistingRating: boolean): boolean {
  return sale.status === 'completed' && !hasExistingRating;
}

