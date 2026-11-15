'use client';

import { useEffect, useRef } from 'react';
import { getStore, mutateStore } from '@/lib/mock/store';
import type { WasteType } from '@/types/admin';
import type { WasteEvent } from '@/types/organization';

export function useSmartBinSimulation(enabled: boolean = true, orgId: string = 'org-umutuzo') {
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (!enabled) return;

    const wasteTypes: { type: WasteType; weightMin: number; weightMax: number; location: string }[] = [
      { type: 'organic', weightMin: 0.8, weightMax: 2.4, location: 'Kitchen Bay #1' },
      { type: 'plastic', weightMin: 0.3, weightMax: 1.2, location: 'Banquet Hall Sorting Station' },
      { type: 'paper', weightMin: 0.4, weightMax: 1.5, location: 'Admin Office Recycler' },
      { type: 'glass', weightMin: 0.6, weightMax: 2.1, location: 'Lounge Bar Collection' },
    ];

    timerRef.current = setInterval(() => {
      // Pick random stream
      const pick = wasteTypes[Math.floor(Math.random() * wasteTypes.length)];
      const weight = Math.round((pick.weightMin + Math.random() * (pick.weightMax - pick.weightMin)) * 10) / 10;
      const now = new Date().toISOString();

      const newEvent: WasteEvent = {
        id: `ev-${Date.now()}`,
        orgId,
        binId: `bin-org-${pick.type}-01`,
        locationLabel: pick.location,
        occurredAt: now,
        wasteType: pick.type,
        weightKg: weight,
        confidencePct: Math.round(92 + Math.random() * 7),
        verified: true,
      };

      mutateStore((store) => {
        store.orgWasteEvents = store.orgWasteEvents ?? [];
        store.orgWasteEvents.unshift(newEvent);
        // Keep last 150 events
        if (store.orgWasteEvents.length > 150) {
          store.orgWasteEvents = store.orgWasteEvents.slice(0, 150);
        }

        // Update outcome total
        if (store.orgOutcomes?.[orgId]) {
          store.orgOutcomes[orgId].totalGeneratedKg =
            Math.round((store.orgOutcomes[orgId].totalGeneratedKg + weight) * 10) / 10;
          if (pick.type === 'organic') {
            store.orgOutcomes[orgId].compostedKg =
              Math.round((store.orgOutcomes[orgId].compostedKg + weight) * 10) / 10;
          } else if (pick.type === 'plastic' || pick.type === 'paper' || pick.type === 'glass') {
            store.orgOutcomes[orgId].recycledKg =
              Math.round((store.orgOutcomes[orgId].recycledKg + weight) * 10) / 10;
          }
        }

        // Update fill percentage on matching bin
        const bin = store.bins?.find((b) => b.orgId === orgId && b.wasteType === pick.type);
        if (bin) {
          bin.fillPct = Math.min(98, bin.fillPct + Math.round(weight * 1.5));
          bin.lastReadingAt = now;
        }
      });
    }, 5000);

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [enabled, orgId]);
}

