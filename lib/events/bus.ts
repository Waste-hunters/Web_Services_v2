export type PortalEventType =
  | 'district:payer_registered'
  | 'district:payment_recorded'
  | 'district:payment_hold_toggled'
  | 'district:collection_verified'
  | 'district:reminder_sent'
  | 'company:collection_status_changed'
  | 'admin:user_created'
  | 'org.registered'
  | 'org.verified'
  | 'org.rejected'
  | 'user.statusChanged'
  | 'bin.assigned'
  | 'bin.requested'
  | 'waste.classified'
  | 'waste.misclassificationReported'
  | 'hazardous.logged'
  | 'listing.published'
  | 'listing.paused'
  | 'listing.closed'
  | 'listing.expired'
  | 'inquiry.created'
  | 'inquiry.responded'
  | 'inquiry.countered'
  | 'inquiry.confirmed'
  | 'sale.completed'
  | 'sale.cancelled'
  | 'report.generated'
  | 'report.submitted'
  | 'payer.statusChanged'
  | 'collection.scheduled'
  | 'buyer.registered'
  | 'buyer.verified'
  | 'buyer.rejected'
  | 'buyer.licenseVerified'
  | 'buyer.updated'
  | 'inquiry.buyerReplied'
  | 'sale.rescheduled'
  | 'rating.submitted';

export interface PortalEvent<T = Record<string, unknown>> {
  id: string;
  type: PortalEventType | string;
  sourcePortal: 'admin' | 'company' | 'district' | 'organization' | 'buyer';
  timestamp: string;
  payload: T;
}

type EventListener = (event: PortalEvent) => void;

const listeners = new Set<EventListener>();
const recentEvents: PortalEvent[] = [];

export function emitPortalEvent<T = Record<string, unknown>>(
  type: PortalEventType,
  sourcePortal: PortalEvent['sourcePortal'],
  payload: T
): PortalEvent<T> {
  const evt: PortalEvent<T> = {
    id: `evt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    type,
    sourcePortal,
    timestamp: new Date().toISOString(),
    payload,
  };
  recentEvents.unshift(evt as PortalEvent);
  if (recentEvents.length > 50) recentEvents.pop();
  for (const listener of listeners) {
    listener(evt as PortalEvent);
  }
  return evt;
}

export function subscribePortalEvent(listener: EventListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getRecentPortalEvents(): PortalEvent[] {
  return [...recentEvents];
}

