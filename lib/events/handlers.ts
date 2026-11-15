import { mutateStore } from '@/lib/mock/store';
import { subscribePortalEvent, type PortalEvent } from './bus';

let initialized = false;

export function initPortalEventHandlers(): void {
  if (initialized) return;
  initialized = true;

  subscribePortalEvent((event: PortalEvent) => {
    switch (event.type) {
      case 'org.registered': {
        const payload = event.payload as { orgId: string; name: string; contactEmail: string };
        mutateStore((db) => {
          // Add Admin alert for verification
          db.alerts.unshift({
            id: `alt-org-${Date.now()}`,
            severity: 'info',
            type: 'org_pending_verification',
            title: `Organization awaiting verification: ${payload.name}`,
            description: `${payload.name} (${payload.contactEmail}) registered and is awaiting seller verification.`,
            source: { kind: 'user', id: payload.orgId, label: payload.name },
            status: 'open',
            read: false,
            createdAt: new Date().toISOString(),
          });
        });
        break;
      }

      case 'org.verified': {
        const payload = event.payload as { orgId: string };
        mutateStore((db) => {
          const org = db.organizations.find((o) => o.id === payload.orgId);
          if (org) {
            org.verification = 'verified';
            delete org.rejectionReason;
          }
          // Mark verification alert resolved
          const alert = db.alerts.find(
            (a) => a.type === 'org_pending_verification' && a.source.id === payload.orgId
          );
          if (alert) alert.status = 'resolved';

          // Notify organization
          db.orgNotifications.unshift({
            id: `notif-v-${Date.now()}`,
            orgId: payload.orgId,
            title: 'Organization verified by Administrator',
            description: 'Your organization profile has been verified. You can now publish marketplace listings.',
            category: 'system',
            createdAt: new Date().toISOString(),
            read: false,
            href: '/organization/listings',
          });
        });
        break;
      }

      case 'org.rejected': {
        const payload = event.payload as { orgId: string; reason: string };
        mutateStore((db) => {
          const org = db.organizations.find((o) => o.id === payload.orgId);
          if (org) {
            org.verification = 'rejected';
            org.rejectionReason = payload.reason;
          }
          db.orgNotifications.unshift({
            id: `notif-r-${Date.now()}`,
            orgId: payload.orgId,
            title: 'Verification rejected by Administrator',
            description: `Reason: ${payload.reason}. Please review your documentation in Settings.`,
            category: 'system',
            createdAt: new Date().toISOString(),
            read: false,
            href: '/organization/settings?tab=profile',
          });
        });
        break;
      }

      case 'bin.requested': {
        const payload = event.payload as { orgId: string; orgName: string; location: string; wasteType: string };
        mutateStore((db) => {
          db.alerts.unshift({
            id: `alt-binreq-${Date.now()}`,
            severity: 'info',
            type: 'bin_requested',
            title: `Smart bin requested: ${payload.orgName}`,
            description: `Request for a ${payload.wasteType} smart bin at ${payload.location}.`,
            source: { kind: 'bin', label: `${payload.orgName} (${payload.location})` },
            status: 'open',
            read: false,
            createdAt: new Date().toISOString(),
          });
        });
        break;
      }

      case 'bin.assigned': {
        const payload = event.payload as { binId: string; orgId: string };
        mutateStore((db) => {
          const bin = db.bins.find((b) => b.id === payload.binId);
          if (bin) {
            bin.orgId = payload.orgId;
          }
        });
        break;
      }

      case 'user.statusChanged': {
        const payload = event.payload as { userId: string; status: 'active' | 'inactive' | 'suspended' };
        if (payload.status === 'suspended') {
          mutateStore((db) => {
            const user = db.users.find((u) => u.id === payload.userId);
            if (user && user.role === 'organization' && user.organizationId) {
              // Pause all active listings for this organization
              for (const listing of db.orgListings) {
                if (listing.orgId === user.organizationId && listing.status === 'active') {
                  listing.status = 'paused';
                  listing.closeReason = 'Seller suspended';
                }
              }
            }
          });
        }
        break;
      }

      case 'inquiry.confirmed': {
        const payload = event.payload as { inquiryId: string; listingId: string; agreedPrice: number; quantityKg: number; buyerName: string };
        mutateStore((db) => {
          const inq = db.orgInquiries.find((i) => i.id === payload.inquiryId);
          if (inq) inq.status = 'confirmed';

          const listing = db.orgListings.find((l) => l.id === payload.listingId);
          if (listing) {
            listing.volumeKg = Math.max(0, listing.volumeKg - payload.quantityKg);
            if (listing.volumeKg === 0) listing.status = 'sold_out';
          }

          // Create scheduled sale
          db.orgSales.unshift({
            id: `sale-2026-${String(db.orgSales.length + 1).padStart(3, '0')}`,
            inquiryId: payload.inquiryId,
            listingId: payload.listingId,
            buyerName: payload.buyerName,
            quantityKg: payload.quantityKg,
            pricePerKgRwf: payload.agreedPrice,
            totalRwf: payload.quantityKg * payload.agreedPrice,
            pickupAt: inq?.preferredPickupDate ?? new Date(Date.now() + 86400000 * 2).toISOString(),
            status: 'scheduled',
          });
        });
        break;
      }

      case 'sale.completed': {
        const payload = event.payload as { saleId: string; actualKg: number };
        mutateStore((db) => {
          const sale = db.orgSales.find((s) => s.id === payload.saleId);
          if (sale) {
            sale.status = 'completed';
            sale.actualKg = payload.actualKg;
            sale.totalRwf = Math.round(payload.actualKg * sale.pricePerKgRwf);
            sale.completedAt = new Date().toISOString();
          }
        });
        break;
      }

      case 'payer.statusChanged': {
        const payload = event.payload as { payerId: string; status: string };
        mutateStore((db) => {
          const org = db.organizations.find((o) => o.payerId === payload.payerId);
          if (org && payload.status === 'overdue') {
            db.orgNotifications.unshift({
              id: `notif-fee-${Date.now()}`,
              orgId: org.id,
              title: 'District Waste Collection Fee Overdue',
              description: 'Your sector waste collection payment is past due. Pickups may be held.',
              category: 'fee',
              createdAt: new Date().toISOString(),
              read: false,
              href: '/organization/settings?tab=collection',
            });
          }
        });
        break;
      }

      case 'buyer.registered': {
        const payload = event.payload as { buyerId: string; name: string; contactEmail: string };
        mutateStore((db) => {
          db.alerts.unshift({
            id: `alt-byr-${Date.now()}`,
            severity: 'info',
            type: 'buyer_pending_verification',
            title: `Material Buyer awaiting verification: ${payload.name}`,
            description: `${payload.name} (${payload.contactEmail}) registered as a secondary material buyer and is awaiting verification.`,
            source: { kind: 'user', id: payload.buyerId, label: payload.name },
            status: 'open',
            read: false,
            createdAt: new Date().toISOString(),
          });
        });
        break;
      }

      case 'buyer.verified': {
        const payload = event.payload as { buyerId: string };
        mutateStore((db) => {
          const buyer = db.buyers.find((b) => b.id === payload.buyerId);
          if (buyer) {
            buyer.verification = 'verified';
            delete buyer.rejectionReason;
          }
          const alert = db.alerts.find(
            (a) => a.type === 'buyer_pending_verification' && a.source.id === payload.buyerId
          );
          if (alert) alert.status = 'resolved';

          db.buyerNotifications.unshift({
            id: `bnotif-v-${Date.now()}`,
            buyerId: payload.buyerId,
            title: 'Buyer Account Verified',
            description: 'Your buyer account has been verified by municipal administration. You can now send purchase inquiries.',
            category: 'system',
            createdAt: new Date().toISOString(),
            read: false,
            href: '/buyer/companies',
          });
        });
        break;
      }

      case 'rating.submitted': {
        const payload = event.payload as { saleId: string; orgId: string; buyerId: string; stars: 1 | 2 | 3 | 4 | 5; tags: string[]; comment?: string };
        mutateStore((db) => {
          db.sellerRatings.unshift({
            id: `rat-${Date.now()}`,
            saleId: payload.saleId,
            orgId: payload.orgId,
            buyerId: payload.buyerId,
            stars: payload.stars,
            tags: payload.tags,
            comment: payload.comment,
            at: new Date().toISOString(),
          });
          const sale = db.orgSales.find((s) => s.id === payload.saleId);
          if (sale) {
            sale.rating = payload.stars;
          }
        });
        break;
      }
    }
  });
}

