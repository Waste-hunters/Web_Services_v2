import { simulateNetwork } from '../client';
import { getStore, mutateStore } from '@/lib/mock/store';
import type { DistrictSettings } from '@/types/district';

export async function getDistrictSettings(): Promise<DistrictSettings> {
  await simulateNetwork(70, 140);
  const db = getStore();
  return { ...db.districtSettings };
}

export async function updateDistrictSettings(
  patch: Partial<DistrictSettings>
): Promise<DistrictSettings> {
  await simulateNetwork(130, 220);
  let updated!: DistrictSettings;
  mutateStore((db) => {
    db.districtSettings = {
      ...db.districtSettings,
      ...patch,
    };
    updated = { ...db.districtSettings };
  });
  return updated;
}

