import { getStore, mutateStore } from '@/lib/mock/store';
import { simulateNetwork } from '@/lib/api/client';
import { emitPortalEvent } from '@/lib/events/bus';
import type { Inquiry, InquiryMessage, InquiryStatus, Sale } from '@/types/organization';

export interface BuyerInquiryWithDetails extends Inquiry {
  listingTitle: string;
  wasteType: string;
  sellerName: string;
  sellerSector: string;
  sellerDistrict: string;
  lastMessageSnippet?: string;
  messagesCount: number;
}

export async function listBuyerInquiries(
  buyerId = 'byr-001',
  status?: InquiryStatus | 'all'
): Promise<BuyerInquiryWithDetails[]> {
  await simulateNetwork(150, 300);
  const store = getStore();

  let list = (store.orgInquiries ?? []).filter((i) => i.buyerId === buyerId);
  if (status && status !== 'all') {
    list = list.filter((i) => i.status === status);
  }

  // Enrich with seller and listing details
  return list.map((inq) => {
    const listing = store.orgListings?.find((l) => l.id === inq.listingId);
    const seller = store.organizations?.find((o) => o.id === (inq.orgId || listing?.orgId));
    const messages = (store.orgInquiryMessages ?? []).filter((m) => m.inquiryId === inq.id);
    const lastMsg = messages[messages.length - 1];

    const fallbackSnippet =
      inq.status === 'confirmed'
        ? 'Terms agreed · Collection order confirmed'
        : inq.status === 'responded'
        ? 'Counter-proposal received from seller'
        : inq.status === 'declined'
        ? 'Inquiry declined by seller'
        : inq.status === 'withdrawn'
        ? 'Inquiry withdrawn'
        : 'Initial offer submitted · Awaiting seller response';

    return {
      ...inq,
      listingTitle: listing?.title || 'Recyclable Stream',
      wasteType: listing?.wasteType || 'plastic',
      sellerName: seller?.name || 'Verified Seller',
      sellerSector: seller?.sector || 'Kimironko',
      sellerDistrict: seller?.districtId ? 'Gasabo' : 'Kigali',
      lastMessageSnippet: lastMsg?.text || (lastMsg as any)?.body || fallbackSnippet,
      messagesCount: messages.length,
    };
  });
}

export async function getBuyerInquiryThread(inquiryId: string): Promise<{
  inquiry: Inquiry;
  messages: InquiryMessage[];
  listing?: any;
  seller?: any;
}> {
  await simulateNetwork(100, 200);
  const store = getStore();

  const inquiry = store.orgInquiries?.find((i) => i.id === inquiryId);
  if (!inquiry) throw new Error('Inquiry not found');

  const messages = (store.orgInquiryMessages ?? []).filter((m) => m.inquiryId === inquiryId);
  const listing = store.orgListings?.find((l) => l.id === inquiry.listingId);
  const seller = store.organizations?.find((o) => o.id === (inquiry.orgId || listing?.orgId));

  // Mark unreadForBuyer as false when thread is viewed
  if (inquiry.unreadForBuyer) {
    mutateStore((db) => {
      const target = db.orgInquiries?.find((i) => i.id === inquiryId);
      if (target) target.unreadForBuyer = false;
    });
  }

  return {
    inquiry,
    messages,
    listing,
    seller,
  };
}

export async function sendBuyerReply(
  inquiryId: string,
  text: string
): Promise<InquiryMessage> {
  await simulateNetwork(150, 300);
  const now = new Date().toISOString();

  const newMsg: InquiryMessage = {
    id: `msg-${Date.now()}`,
    inquiryId,
    from: 'buyer',
    kind: 'text',
    text: text.trim(),
    at: now,
  };

  mutateStore((db) => {
    db.orgInquiryMessages = db.orgInquiryMessages ?? [];
    db.orgInquiryMessages.push(newMsg);

    const inq = db.orgInquiries?.find((i) => i.id === inquiryId);
    if (inq) {
      inq.lastActivityAt = now;
      inq.unreadForOrg = true;
    }
  });

  return newMsg;
}

export async function sendBuyerCounterOffer(
  inquiryId: string,
  counter: {
    quantityKg: number;
    pricePerKgRwf: number;
    pickupDate?: string;
    pickupWindow?: string;
    note?: string;
  }
): Promise<Inquiry> {
  await simulateNetwork(200, 400);
  const now = new Date().toISOString();

  let updatedInquiry: Inquiry | undefined;

  const counterMsg: InquiryMessage = {
    id: `msg-${Date.now()}`,
    inquiryId,
    from: 'buyer',
    kind: 'counter',
    text: counter.note?.trim() || `Counter-offer: ${counter.quantityKg.toLocaleString()} kg at ${counter.pricePerKgRwf.toLocaleString()} RWF/kg.`,
    offer: {
      quantityKg: counter.quantityKg,
      pricePerKgRwf: counter.pricePerKgRwf,
      pickupDate: counter.pickupDate,
      pickupWindow: counter.pickupWindow,
      transport: 'buyer',
    },
    at: now,
  };

  mutateStore((db) => {
    const inq = db.orgInquiries?.find((i) => i.id === inquiryId);
    if (!inq) throw new Error('Inquiry not found');

    inq.quantityKg = counter.quantityKg;
    inq.offeredPricePerKgRwf = counter.pricePerKgRwf;
    if (counter.pickupDate) inq.preferredPickupDate = counter.pickupDate;
    inq.status = 'pending'; // awaiting seller review again
    inq.unreadForOrg = true;
    inq.unreadForBuyer = false;
    inq.lastActivityAt = now;

    db.orgInquiryMessages = db.orgInquiryMessages ?? [];
    db.orgInquiryMessages.push(counterMsg);

    updatedInquiry = { ...inq };
  });

  if (!updatedInquiry) throw new Error('Failed to update inquiry');

  emitPortalEvent('inquiry.countered', 'buyer', {
    inquiryId,
    quantityKg: counter.quantityKg,
    pricePerKgRwf: counter.pricePerKgRwf,
  });

  return updatedInquiry;
}

export async function acceptSellerOffer(inquiryId: string): Promise<{ inquiry: Inquiry; sale: Sale }> {
  await simulateNetwork(250, 450);
  const now = new Date().toISOString();

  let resultingInquiry: Inquiry | undefined;
  let resultingSale: Sale | undefined;

  mutateStore((db) => {
    const inq = db.orgInquiries?.find((i) => i.id === inquiryId);
    if (!inq) throw new Error('Inquiry not found');

    inq.status = 'confirmed';
    inq.confirmedBy = 'buyer';
    inq.unreadForOrg = true;
    inq.unreadForBuyer = false;
    inq.lastActivityAt = now;

    // Add confirmation message to thread
    db.orgInquiryMessages = db.orgInquiryMessages ?? [];
    db.orgInquiryMessages.push({
      id: `msg-${Date.now()}`,
      inquiryId,
      from: 'buyer',
      kind: 'accept',
      text: 'Offer accepted by buyer. Scheduled collection order generated.',
      at: now,
    });

    const listing = db.orgListings?.find((l) => l.id === inq.listingId);
    const pickupDate = inq.preferredPickupDate || new Date(Date.now() + 86400000 * 2).toISOString();

    const saleId = `sale-${Date.now()}`;
    const totalRwf = Math.round(inq.quantityKg * inq.offeredPricePerKgRwf);

    const newSale: Sale = {
      id: saleId,
      orgId: inq.orgId || listing?.orgId,
      inquiryId: inq.id,
      listingId: inq.listingId,
      buyerId: inq.buyerId,
      buyerName: inq.buyerName,
      quantityKg: inq.quantityKg,
      pricePerKgRwf: inq.offeredPricePerKgRwf,
      totalRwf,
      pickupAt: pickupDate,
      pickupWindow: 'Morning (09:00 - 12:00)',
      transport: 'buyer',
      status: 'scheduled',
    };

    db.orgSales = db.orgSales ?? [];
    db.orgSales.unshift(newSale);

    // Notify organization
    if (inq.orgId) {
      db.orgNotifications = db.orgNotifications ?? [];
      db.orgNotifications.unshift({
        id: `notif-acc-${Date.now()}`,
        orgId: inq.orgId,
        title: 'Offer Accepted by Buyer',
        description: `${inq.buyerName} accepted terms for ${inq.quantityKg} kg. Order ${saleId} is scheduled for collection.`,
        category: 'marketplace',
        createdAt: now,
        read: false,
        href: `/organization/listings?tab=sales`,
      });
    }

    resultingInquiry = { ...inq };
    resultingSale = newSale;
  });

  if (!resultingInquiry || !resultingSale) throw new Error('Failed to confirm offer');

  emitPortalEvent('inquiry.confirmed', 'buyer', {
    inquiryId,
    saleId: resultingSale.id,
    quantityKg: resultingSale.quantityKg,
    totalRwf: resultingSale.totalRwf,
  });

  return {
    inquiry: resultingInquiry,
    sale: resultingSale,
  };
}

export async function withdrawBuyerInquiry(inquiryId: string): Promise<Inquiry> {
  await simulateNetwork(150, 300);
  const now = new Date().toISOString();
  let updated: Inquiry | undefined;

  mutateStore((db) => {
    const inq = db.orgInquiries?.find((i) => i.id === inquiryId);
    if (!inq) throw new Error('Inquiry not found');

    inq.status = 'withdrawn';
    inq.lastActivityAt = now;
    inq.unreadForOrg = true;

    db.orgInquiryMessages = db.orgInquiryMessages ?? [];
    db.orgInquiryMessages.push({
      id: `msg-${Date.now()}`,
      inquiryId,
      from: 'buyer',
      kind: 'system',
      text: 'Inquiry was withdrawn by the buyer.',
      at: now,
    });

    updated = { ...inq };
  });

  if (!updated) throw new Error('Failed to withdraw inquiry');
  return updated;
}

