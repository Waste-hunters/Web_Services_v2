// TODO(backend): Replace with /api/admin/alerts endpoints.

import { simulateNetwork } from './client';
import { getStore, mutateStore } from '@/lib/mock/store';
import type { Alert, PaginatedResult } from '@/types/admin';

export interface ListAlertsParams {
  tab?: 'open' | 'acknowledged' | 'resolved' | 'all';
  severity?: 'all' | 'critical' | 'warning' | 'info';
  type?: string;
  search?: string;
  page?: number;
  pageSize?: number;
}

export interface AlertsSummaryStats {
  open: number;
  critical: number;
  acknowledged: number;
  resolvedToday: number;
  unread: number;
}

export function computeAlertsSummarySync(): AlertsSummaryStats {
  const db = getStore();
  const todayStr = new Date().toISOString().slice(0, 10);
  const seedAnchorToday = '2026-11-10';
  return {
    open: db.alerts.filter((a) => a.status === 'open').length,
    critical: db.alerts.filter((a) => a.status === 'open' && a.severity === 'critical').length,
    acknowledged: db.alerts.filter((a) => a.status === 'acknowledged').length,
    resolvedToday: db.alerts.filter(
      (a) =>
        a.status === 'resolved' &&
        a.resolvedAt &&
        (a.resolvedAt.startsWith(todayStr) || a.resolvedAt.startsWith(seedAnchorToday))
    ).length,
    unread: db.alerts.filter((a) => !a.read && a.status === 'open').length,
  };
}

export async function getAlertsSummary(): Promise<AlertsSummaryStats> {
  await simulateNetwork(250, 380);
  return computeAlertsSummarySync();
}

export async function listAlerts(params: ListAlertsParams = {}): Promise<PaginatedResult<Alert>> {
  await simulateNetwork(250, 450);

  const db = getStore();
  const page = params.page ?? 1;
  const pageSize = params.pageSize ?? 25;
  const query = (params.search ?? '').trim().toLowerCase();

  const items = db.alerts
    .filter((a) => {
      if (params.tab && params.tab !== 'all' && a.status !== params.tab) return false;
      if (params.severity && params.severity !== 'all' && a.severity !== params.severity) return false;
      if (params.type && params.type !== 'all' && a.type !== params.type) return false;
      if (query) {
        const hit =
          a.title.toLowerCase().includes(query) ||
          a.description.toLowerCase().includes(query) ||
          a.source.label.toLowerCase().includes(query);
        if (!hit) return false;
      }
      return true;
    })
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const total = items.length;
  const start = (page - 1) * pageSize;
  return {
    items: items.slice(start, start + pageSize),
    total,
    page,
    pageSize,
  };
}

export async function acknowledgeAlert(id: string, actor = 'Eric Mugisha'): Promise<Alert> {
  await simulateNetwork(250, 420);

  let updated: Alert | undefined;
  mutateStore((store) => {
    const alert = store.alerts.find((a) => a.id === id);
    if (!alert) throw new Error('Alert not found.');
    alert.status = 'acknowledged';
    alert.read = true;
    alert.acknowledgedAt = new Date().toISOString();
    alert.acknowledgedBy = actor;
    updated = { ...alert };
  });
  if (!updated) throw new Error('Alert not found.');
  return updated;
}

export async function acknowledgeAllAlerts(actor = 'Eric Mugisha'): Promise<number> {
  await simulateNetwork(280, 480);

  let count = 0;
  const now = new Date().toISOString();
  mutateStore((store) => {
    for (const alert of store.alerts) {
      if (alert.status === 'open') {
        alert.status = 'acknowledged';
        alert.read = true;
        alert.acknowledgedAt = now;
        alert.acknowledgedBy = actor;
        count += 1;
      }
    }
  });
  return count;
}

export async function resolveAlert(
  id: string,
  note?: string,
  actor = 'Eric Mugisha'
): Promise<Alert> {
  await simulateNetwork(250, 450);

  let updated: Alert | undefined;
  const now = new Date().toISOString();
  mutateStore((store) => {
    const alert = store.alerts.find((a) => a.id === id);
    if (!alert) throw new Error('Alert not found.');
    alert.status = 'resolved';
    alert.read = true;
    if (!alert.acknowledgedAt) {
      alert.acknowledgedAt = now;
      alert.acknowledgedBy = actor;
    }
    alert.resolvedAt = now;
    alert.resolvedBy = actor;
    if (note?.trim()) alert.note = note.trim();
    updated = { ...alert };
  });
  if (!updated) throw new Error('Alert not found.');
  return updated;
}

export async function markAllAlertsRead(): Promise<void> {
  await simulateNetwork(150, 280);
  mutateStore((store) => {
    for (const alert of store.alerts) {
      alert.read = true;
    }
  });
}

