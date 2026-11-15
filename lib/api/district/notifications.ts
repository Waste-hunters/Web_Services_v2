import { simulateNetwork } from '../client';
import { getStore, mutateStore } from '@/lib/mock/store';
import type { DistrictNotification, DistrictNotificationCategory } from '@/types/district';

export async function listDistrictNotifications(
  filter: DistrictNotificationCategory | 'all' | 'unread' = 'all'
): Promise<DistrictNotification[]> {
  await simulateNetwork(70, 140);
  const db = getStore();
  let items = [...db.districtNotifications].sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt)
  );
  if (filter === 'unread') {
    items = items.filter((n) => !n.read);
  } else if (filter !== 'all') {
    items = items.filter((n) => n.category === filter);
  }
  return items;
}

export async function getUnreadDistrictNotificationsCount(): Promise<number> {
  const db = getStore();
  return db.districtNotifications.filter((n) => !n.read).length;
}

export async function markDistrictNotificationRead(id: string): Promise<void> {
  await simulateNetwork(60, 120);
  mutateStore((db) => {
    const item = db.districtNotifications.find((n) => n.id === id);
    if (item) item.read = true;
  });
}

export async function markAllDistrictNotificationsRead(): Promise<void> {
  await simulateNetwork(80, 150);
  mutateStore((db) => {
    db.districtNotifications.forEach((n) => {
      n.read = true;
    });
  });
}

