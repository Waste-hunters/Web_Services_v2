import { simulateNetwork } from '../client';
import { getStore, mutateStore } from '@/lib/mock/store';
import { emitPortalEvent } from '@/lib/events/bus';
import { DEFAULT_OFFICER_NAME } from '@/lib/constants/district';
import type {
  CollectionVerificationStatus,
  DistrictCollectionLink,
  DistrictCollectionStatus,
  KimironkoZone,
} from '@/types/district';

export interface ListDistrictCollectionsParams {
  search?: string;
  status?: DistrictCollectionStatus | 'all';
  verification?: CollectionVerificationStatus | 'all';
  zone?: KimironkoZone | 'all';
}

export async function listDistrictCollections(
  params: ListDistrictCollectionsParams = {}
): Promise<DistrictCollectionLink[]> {
  await simulateNetwork(90, 180);
  const db = getStore();
  let items = [...db.districtCollections];

  if (params.status && params.status !== 'all') {
    items = items.filter((c) => c.status === params.status);
  }
  if (params.verification && params.verification !== 'all') {
    items = items.filter((c) => c.paymentVerified === params.verification);
  }
  if (params.zone && params.zone !== 'all') {
    items = items.filter((c) => c.zone === params.zone);
  }
  if (params.search && params.search.trim()) {
    const q = params.search.trim().toLowerCase();
    items = items.filter(
      (c) =>
        c.code.toLowerCase().includes(q) ||
        (c.payerName?.toLowerCase().includes(q) ?? false) ||
        c.zone.toLowerCase().includes(q) ||
        c.driverName.toLowerCase().includes(q)
    );
  }

  return items;
}

export async function linkPayerToCollection(
  collectionId: string,
  payerId: string
): Promise<DistrictCollectionLink> {
  await simulateNetwork(130, 220);
  let updated!: DistrictCollectionLink;
  mutateStore((db) => {
    const col = db.districtCollections.find((c) => c.id === collectionId);
    const payer = db.districtPayers.find((p) => p.id === payerId);
    if (!col || !payer) throw new Error('Collection or payer not found.');

    col.payerId = payer.id;
    col.payerName = payer.name;
    col.zone = payer.zone;
    payer.linkedCollectionsCount += 1;

    if (payer.holdActive) {
      col.paymentVerified = 'held';
      if (col.status !== 'completed') col.status = 'blocked';
    } else if (payer.paymentStatus === 'paid' || payer.paymentStatus === 'partial') {
      col.paymentVerified = 'verified';
      col.verifiedBy = db.districtSettings?.officerName ?? DEFAULT_OFFICER_NAME;
      col.verifiedAt = new Date().toISOString();
      if (col.status === 'blocked') col.status = 'pending';
    } else {
      col.paymentVerified = 'unverified';
    }
    updated = { ...col };
  });

  emitPortalEvent('district:collection_verified', {
    collectionId,
    paymentVerified: updated.paymentVerified,
  });

  return updated;
}

export async function verifyCollectionPayment(
  collectionId: string
): Promise<DistrictCollectionLink> {
  await simulateNetwork(120, 200);
  let updated!: DistrictCollectionLink;
  mutateStore((db) => {
    const col = db.districtCollections.find((c) => c.id === collectionId);
    if (!col) throw new Error('Collection not found.');
    if (!col.payerId) throw new Error('Link a payer before verifying payment.');

    const payer = db.districtPayers.find((p) => p.id === col.payerId);
    if (payer?.holdActive && db.districtSettings?.requirePaymentBeforePickup) {
      throw new Error('Payer has an active overdue hold. Record payment or lift hold first.');
    }

    col.paymentVerified = 'verified';
    col.verifiedBy = db.districtSettings?.officerName ?? DEFAULT_OFFICER_NAME;
    col.verifiedAt = new Date().toISOString();
    if (col.status === 'blocked') col.status = 'pending';
    updated = { ...col };
  });

  emitPortalEvent('district:collection_verified', {
    collectionId,
    paymentVerified: updated.paymentVerified,
  });

  return updated;
}

export async function updateDistrictCollectionStatus(
  collectionId: string,
  status: DistrictCollectionStatus
): Promise<DistrictCollectionLink> {
  await simulateNetwork(130, 220);
  let updated!: DistrictCollectionLink;
  let companyCollectionId: string | undefined;

  mutateStore((db) => {
    const col = db.districtCollections.find((c) => c.id === collectionId);
    if (!col) throw new Error('Collection not found.');

    if (
      status === 'completed' &&
      db.districtSettings?.requirePaymentBeforePickup &&
      col.paymentVerified !== 'verified'
    ) {
      throw new Error('Payment verification is required before marking this pickup completed.');
    }

    col.status = status;
    if (status === 'completed' && col.collectedKg === 0) {
      col.collectedKg = col.estimatedKg;
    }

    companyCollectionId = col.companyCollectionId;
    if (companyCollectionId) {
      const compCol = db.companyCollections.find((c) => c.id === companyCollectionId);
      if (compCol) {
        compCol.status =
          status === 'completed'
            ? 'completed'
            : status === 'in_progress'
              ? 'in_progress'
              : status === 'blocked'
                ? 'delayed'
                : 'pending';
        if (status === 'completed') {
          compCol.progressPct = 100;
          compCol.collectedKg = col.collectedKg;
        }
      }
    }

    updated = { ...col };
  });

  if (companyCollectionId) {
    emitPortalEvent('company:collection_status_changed', {
      collectionId: companyCollectionId,
      status,
    });
  }

  return updated;
}

