import { getStore, mutateStore } from '@/lib/mock/store';
import { simulateNetwork } from '@/lib/api/client';
import { emitPortalEvent } from '@/lib/events/bus';
import type { Inquiry, InquiryMessage, InquiryStatus, Offer } from '@/types/organization';

export async function listOrganizationInquiries(
  orgId: string,
  filterStatus?: InquiryStatus | 'all'
): Promise<Inquiry[]> {
  await simulateNetwork(150, 300);
  const store = getStore();

  let list = (store.orgInquiries ?? []).filter((i) => i.orgId === orgId);

  if (filterStatus && filterStatus !== 'all') {
    list = list.filter((i) => i.status === filterStatus);
  }

  return list;
}

export async function getInquiryMessages(inquiryId: string): Promise<InquiryMessage[]> {
  await simulateNetwork(100, 200);
  const store = getStore();
  return (store.orgInquiryMessages ?? []).filter((m) => m.inquiryId === inquiryId);
}

export async function sendInquiryMessage(
  inquiryId: string,
  input: {
    senderId: string;
    senderName: string;
    senderRole: 'organization' | 'buyer';
    body: string;
  }
): Promise<InquiryMessage> {
  await simulateNetwork(150, 300);

  const now = new Date().toISOString();
  const newMessage: InquiryMessage = {
    id: `msg-${Date.now()}`,
    inquiryId,
    senderId: input.senderId,
    senderName: input.senderName,
    senderRole: input.senderRole,
    body: input.body,
    timestamp: now,
  };

  mutateStore((store) => {
    store.orgInquiryMessages = store.orgInquiryMessages ?? [];
    store.orgInquiryMessages.push(newMessage);

    const inq = store.orgInquiries?.find((i) => i.id === inquiryId);
    if (inq) {
      inq.lastActivityAt = now;
      if (input.senderRole === 'organization' && inq.status === 'pending') {
        inq.status = 'responded';
      }
    }
  });

  return newMessage;
}

export async function acceptOffer(inquiryId: string): Promise<Inquiry> {
  await simulateNetwork(200, 400);

  let updatedInquiry: Inquiry | undefined;
  mutateStore((store) => {
    const inq = store.orgInquiries?.find((i) => i.id === inquiryId);
    if (!inq) throw new Error('Inquiry not found');
    if (inq.offer) {
      inq.offer.status = 'accepted';
    }
    inq.status = 'confirmed';
    inq.lastActivityAt = new Date().toISOString();
    updatedInquiry = { ...inq };
  });

  if (!updatedInquiry) throw new Error('Inquiry not found');

  emitPortalEvent(
    'inquiry.confirmed',
    {
      inquiryId: updatedInquiry.id,
      listingId: updatedInquiry.listingId,
      buyerName: updatedInquiry.buyerName,
      buyerCompany: updatedInquiry.buyerCompany,
      quantityKg: updatedInquiry.offer?.proposedKg ?? 500,
      pricePerKg: updatedInquiry.offer?.proposedPricePerKg ?? 200,
      totalRwf: (updatedInquiry.offer?.proposedKg ?? 500) * (updatedInquiry.offer?.proposedPricePerKg ?? 200),
      confirmedAt: new Date().toISOString(),
    },
    'organization'
  );

  return updatedInquiry;
}

export async function counterOffer(
  inquiryId: string,
  counter: { proposedKg: number; proposedPricePerKg: number; proposedPickupDate?: string }
): Promise<Inquiry> {
  await simulateNetwork(200, 400);

  let updatedInquiry: Inquiry | undefined;
  mutateStore((store) => {
    const inq = store.orgInquiries?.find((i) => i.id === inquiryId);
    if (!inq) throw new Error('Inquiry not found');
    if (!inq.offer) {
      inq.offer = {
        id: `off-${Date.now()}`,
        proposedKg: counter.proposedKg,
        proposedPricePerKg: counter.proposedPricePerKg,
        proposedPickupDate: counter.proposedPickupDate,
        status: 'pending',
        createdAt: new Date().toISOString(),
      };
    } else {
      inq.offer.proposedKg = counter.proposedKg;
      inq.offer.proposedPricePerKg = counter.proposedPricePerKg;
      if (counter.proposedPickupDate) {
        inq.offer.proposedPickupDate = counter.proposedPickupDate;
      }
      inq.offer.status = 'pending';
    }
    inq.status = 'responded';
    inq.lastActivityAt = new Date().toISOString();

    // Add automated message to thread
    store.orgInquiryMessages = store.orgInquiryMessages ?? [];
    store.orgInquiryMessages.push({
      id: `msg-${Date.now()}`,
      inquiryId,
      senderId: inq.orgId,
      senderName: 'Umutuzo Grand Hotel',
      senderRole: 'organization',
      body: `Counter-offer submitted: ${counter.proposedKg.toLocaleString()} kg at ${counter.proposedPricePerKg.toLocaleString()} RWF/kg (Total: ${Math.round(
        counter.proposedKg * counter.proposedPricePerKg
      ).toLocaleString()} RWF).`,
      timestamp: new Date().toISOString(),
    });

    updatedInquiry = { ...inq };
  });

  if (!updatedInquiry) throw new Error('Inquiry not found');
  return updatedInquiry;
}

export async function declineOffer(inquiryId: string, reason?: string): Promise<Inquiry> {
  await simulateNetwork(150, 300);

  let updatedInquiry: Inquiry | undefined;
  mutateStore((store) => {
    const inq = store.orgInquiries?.find((i) => i.id === inquiryId);
    if (!inq) throw new Error('Inquiry not found');
    if (inq.offer) {
      inq.offer.status = 'declined';
    }
    inq.status = 'declined';
    inq.lastActivityAt = new Date().toISOString();

    if (reason) {
      store.orgInquiryMessages = store.orgInquiryMessages ?? [];
      store.orgInquiryMessages.push({
        id: `msg-${Date.now()}`,
        inquiryId,
        senderId: inq.orgId,
        senderName: 'Umutuzo Grand Hotel',
        senderRole: 'organization',
        body: `Offer declined: ${reason}`,
        timestamp: new Date().toISOString(),
      });
    }

    updatedInquiry = { ...inq };
  });

  if (!updatedInquiry) throw new Error('Inquiry not found');
  return updatedInquiry;
}

