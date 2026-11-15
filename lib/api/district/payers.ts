import { simulateNetwork } from '../client';
import { getStore, mutateStore } from '@/lib/mock/store';
import { emitPortalEvent } from '@/lib/events/bus';
import {
  DEFAULT_DISTRICT_ID,
  DEFAULT_OFFICER_NAME,
  DEFAULT_SECTOR_NAME,
} from '@/lib/constants/district';
import type {
  DistrictCollectionLink,
  DistrictPayer,
  DistrictPayment,
  KimironkoZone,
  PayerCategory,
  PayerType,
  PaymentMethod,
  PaymentStatus,
} from '@/types/district';

export interface ListDistrictPayersParams {
  search?: string;
  type?: PayerType | 'all';
  zone?: KimironkoZone | 'all';
  status?: PaymentStatus | 'all';
}

export async function listDistrictPayers(
  params: ListDistrictPayersParams = {}
): Promise<DistrictPayer[]> {
  await simulateNetwork(90, 180);
  const db = getStore();
  let items = [...db.districtPayers];

  if (params.type && params.type !== 'all') {
    items = items.filter((p) => p.type === params.type);
  }
  if (params.zone && params.zone !== 'all') {
    items = items.filter((p) => p.zone === params.zone);
  }
  if (params.status && params.status !== 'all') {
    items = items.filter((p) => p.paymentStatus === params.status);
  }
  if (params.search && params.search.trim()) {
    const q = params.search.trim().toLowerCase();
    items = items.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.code.toLowerCase().includes(q) ||
        p.phone.toLowerCase().includes(q) ||
        p.zone.toLowerCase().includes(q) ||
        p.address.toLowerCase().includes(q)
    );
  }

  return items;
}

export async function getDistrictPayerById(id: string): Promise<{
  payer: DistrictPayer | null;
  payments: DistrictPayment[];
  collections: DistrictCollectionLink[];
}> {
  await simulateNetwork(80, 160);
  const db = getStore();
  const payer = db.districtPayers.find((p) => p.id === id) ?? null;
  const payments = db.districtPayments
    .filter((pay) => pay.payerId === id)
    .sort((a, b) => b.recordedAt.localeCompare(a.recordedAt));
  const collections = db.districtCollections.filter((c) => c.payerId === id);
  return { payer, payments, collections };
}

export async function listDistrictPayments(search?: string): Promise<DistrictPayment[]> {
  await simulateNetwork(80, 160);
  const db = getStore();
  let items = [...db.districtPayments].sort((a, b) =>
    b.recordedAt.localeCompare(a.recordedAt)
  );
  if (search && search.trim()) {
    const q = search.trim().toLowerCase();
    items = items.filter(
      (p) =>
        p.receiptNo.toLowerCase().includes(q) ||
        p.payerName.toLowerCase().includes(q) ||
        p.reference.toLowerCase().includes(q) ||
        p.zone.toLowerCase().includes(q)
    );
  }
  return items;
}

export interface RegisterDistrictPayerInput {
  name: string;
  type: PayerType;
  category: PayerCategory;
  phone: string;
  email?: string;
  zone: KimironkoZone;
  address: string;
  monthlyFeeRwf: number;
  organizationId?: string;
}

export async function registerDistrictPayer(
  input: RegisterDistrictPayerInput
): Promise<DistrictPayer> {
  await simulateNetwork(160, 280);
  if (!input.name.trim()) throw new Error('Payer name is required.');
  if (!input.phone.trim()) throw new Error('Phone number is required.');

  let created!: DistrictPayer;
  mutateStore((db) => {
    const nextNum = 101 + db.districtPayers.length;
    created = {
      id: `payer-${Date.now()}`,
      code: `PAY-KIM-${nextNum}`,
      name: input.name.trim(),
      type: input.type,
      category: input.category,
      phone: input.phone.trim(),
      email: input.email?.trim() || undefined,
      zone: input.zone,
      address: input.address.trim() || `${input.zone} Cell, Kimironko`,
      districtId: DEFAULT_DISTRICT_ID,
      sector: DEFAULT_SECTOR_NAME,
      monthlyFeeRwf: Math.max(1000, Math.round(input.monthlyFeeRwf)),
      paidThisMonthRwf: 0,
      balanceRwf: Math.max(1000, Math.round(input.monthlyFeeRwf)),
      paymentStatus: 'pending',
      holdActive: false,
      overdueDays: 0,
      registeredAt: new Date().toISOString(),
      linkedCollectionsCount: 0,
      organizationId: input.organizationId,
    };
    db.districtPayers.unshift(created);
  });

  emitPortalEvent('district:payer_registered', {
    payerId: created.id,
    zone: created.zone,
  });

  return created;
}

export async function importDistrictPayersCsv(
  rows: RegisterDistrictPayerInput[]
): Promise<{ imported: number }> {
  await simulateNetwork(180, 320);
  let count = 0;
  mutateStore((db) => {
    for (const row of rows) {
      if (!row.name.trim()) continue;
      const nextNum = 101 + db.districtPayers.length;
      const fee = Math.max(1000, Math.round(row.monthlyFeeRwf || 5000));
      db.districtPayers.unshift({
        id: `payer-${Date.now()}-${count}`,
        code: `PAY-KIM-${nextNum}`,
        name: row.name.trim(),
        type: row.type,
        category: row.category,
        phone: row.phone.trim() || '+250 788 000 000',
        email: row.email?.trim() || undefined,
        zone: row.zone,
        address: row.address.trim() || `${row.zone} Cell, Kimironko`,
        districtId: DEFAULT_DISTRICT_ID,
        sector: DEFAULT_SECTOR_NAME,
        monthlyFeeRwf: fee,
        paidThisMonthRwf: 0,
        balanceRwf: fee,
        paymentStatus: 'pending',
        holdActive: false,
        overdueDays: 0,
        registeredAt: new Date().toISOString(),
        linkedCollectionsCount: 0,
      });
      count += 1;
    }
  });
  return { imported: count };
}

export interface RecordDistrictPaymentInput {
  payerId: string;
  amountRwf: number;
  method: PaymentMethod;
  reference?: string;
  note?: string;
}

export async function recordDistrictPayment(
  input: RecordDistrictPaymentInput
): Promise<{ payment: DistrictPayment; payer: DistrictPayer }> {
  await simulateNetwork(160, 280);
  if (input.amountRwf <= 0) throw new Error('Payment amount must be greater than zero.');

  let payment!: DistrictPayment;
  let updatedPayer!: DistrictPayer;

  mutateStore((db) => {
    const payer = db.districtPayers.find((p) => p.id === input.payerId);
    if (!payer) throw new Error('Payer not found.');

    const now = new Date().toISOString();
    payer.paidThisMonthRwf += Math.round(input.amountRwf);
    payer.balanceRwf = Math.max(0, payer.monthlyFeeRwf - payer.paidThisMonthRwf);
    payer.lastPaymentAt = now;

    if (payer.balanceRwf === 0) {
      payer.paymentStatus = 'paid';
      payer.overdueDays = 0;
      payer.holdActive = false;
    } else {
      payer.paymentStatus = 'partial';
    }

    // Sync any linked collections if hold was cleared
    db.districtCollections.forEach((col) => {
      if (col.payerId === payer.id) {
        col.paymentVerified = payer.holdActive ? 'held' : 'verified';
        if (!payer.holdActive && col.status === 'blocked') {
          col.status = 'pending';
        }
      }
    });

    const receiptNum = 2401 + db.districtPayments.length;
    payment = {
      id: `pay-${Date.now()}`,
      receiptNo: `RCP-KIM-${receiptNum}`,
      payerId: payer.id,
      payerName: payer.name,
      zone: payer.zone,
      amountRwf: Math.round(input.amountRwf),
      method: input.method,
      monthLabel: 'Nov 2026',
      recordedBy: db.districtSettings?.officerName ?? DEFAULT_OFFICER_NAME,
      recordedAt: now,
      reference: input.reference?.trim() || `TXN-${Math.floor(100000 + Math.random() * 899999)}`,
      note: input.note?.trim() || undefined,
    };
    db.districtPayments.unshift(payment);
    updatedPayer = { ...payer };
  });

  emitPortalEvent('district:payment_recorded', {
    payerId: updatedPayer.id,
    amountRwf: payment.amountRwf,
    receiptNo: payment.receiptNo,
  });

  emitPortalEvent('payer.statusChanged', 'district', {
    payerId: updatedPayer.id,
    status: updatedPayer.paymentStatus,
  });

  return { payment, payer: updatedPayer };
}

export async function togglePayerHold(
  payerId: string,
  holdActive: boolean
): Promise<DistrictPayer> {
  await simulateNetwork(110, 200);
  let updated!: DistrictPayer;
  mutateStore((db) => {
    const payer = db.districtPayers.find((p) => p.id === payerId);
    if (!payer) throw new Error('Payer not found.');
    payer.holdActive = holdActive;
    db.districtCollections.forEach((col) => {
      if (col.payerId === payerId) {
        col.paymentVerified = holdActive ? 'held' : payer.paymentStatus === 'paid' || payer.paymentStatus === 'partial' ? 'verified' : 'unverified';
        if (holdActive && col.status !== 'completed') {
          col.status = 'blocked';
        } else if (!holdActive && col.status === 'blocked') {
          col.status = 'pending';
        }
      }
    });
    updated = { ...payer };
  });

  emitPortalEvent('district:payment_hold_toggled', {
    payerId,
    holdActive,
  });

  emitPortalEvent('payer.statusChanged', 'district', {
    payerId: updated.id,
    status: updated.holdActive ? 'overdue' : updated.paymentStatus,
  });

  return updated;
}

export async function sendPaymentReminders(input: {
  payerIds: string[];
  channel: 'SMS' | 'Email' | 'SMS + Email';
  message: string;
}): Promise<{ sentCount: number }> {
  await simulateNetwork(180, 320);
  if (input.payerIds.length === 0) throw new Error('Select at least one payer.');

  mutateStore((db) => {
    const first = db.districtPayers.find((p) => p.id === input.payerIds[0]);
    db.districtNotifications.unshift({
      id: `dnot-${Date.now()}`,
      title: `Payment reminder sent to ${input.payerIds.length} payer${input.payerIds.length > 1 ? 's' : ''}`,
      description: `Dispatched via ${input.channel}${first ? ` (e.g. ${first.name})` : ''}.`,
      category: 'reminder',
      read: false,
      createdAt: new Date().toISOString(),
      href: '/district/payers',
    });
  });

  emitPortalEvent('district:reminder_sent', {
    count: input.payerIds.length,
    channel: input.channel,
  });

  return { sentCount: input.payerIds.length };
}

