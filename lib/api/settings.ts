// TODO(backend): Replace with /api/admin/settings endpoints.

import { simulateNetwork } from './client';
import { getStore, mutateStore, resetMockStore } from '@/lib/mock/store';
import type { SystemSettings } from '@/types/admin';

export async function getSettings(): Promise<SystemSettings> {
  await simulateNetwork(250, 380);
  return structuredClone(getStore().settings);
}

export async function updateSettings<K extends keyof SystemSettings>(
  section: K,
  value: SystemSettings[K]
): Promise<SystemSettings> {
  await simulateNetwork(280, 460);

  let updated: SystemSettings | undefined;
  mutateStore((store) => {
    store.settings[section] = structuredClone(value);
    updated = structuredClone(store.settings);
  });
  if (!updated) throw new Error('Failed to save settings.');
  return updated;
}

export async function resetAllMockData(): Promise<void> {
  await simulateNetwork(300, 500);
  resetMockStore();
}

