// TODO(backend): Replace with GET /api/admin/search?q=...

import { getStore } from '@/lib/mock/store';
import { DISTRICT_MAP } from '@/lib/constants/admin';

export interface GlobalSearchResultItem {
  id: string;
  kind: 'user' | 'company' | 'area' | 'bin';
  title: string;
  subtitle: string;
  href: string;
}

export interface GlobalSearchGroups {
  users: GlobalSearchResultItem[];
  companies: GlobalSearchResultItem[];
  areas: GlobalSearchResultItem[];
  bins: GlobalSearchResultItem[];
}

export function runGlobalSearchSync(rawQuery: string): GlobalSearchGroups {
  const q = rawQuery.trim().toLowerCase();
  if (!q) {
    return { users: [], companies: [], areas: [], bins: [] };
  }

  const db = getStore();
  const areaById = new Map(db.areas.map((a) => [a.id, a]));

  const users: GlobalSearchResultItem[] = [];
  for (const u of db.users) {
    if (
      u.name.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q)
    ) {
      users.push({
        id: u.id,
        kind: 'user',
        title: u.name,
        subtitle: `${u.email} · ${u.role}`,
        href: `/admin/users?search=${encodeURIComponent(u.email)}`,
      });
      if (users.length >= 4) break;
    }
  }

  const companies: GlobalSearchResultItem[] = [];
  for (const c of db.companies) {
    if (
      c.name.toLowerCase().includes(q) ||
      c.registrationNo.toLowerCase().includes(q) ||
      c.contactEmail.toLowerCase().includes(q)
    ) {
      const dist = DISTRICT_MAP[c.districtId]?.name ?? '';
      companies.push({
        id: c.id,
        kind: 'company',
        title: c.name,
        subtitle: `${c.registrationNo} · ${dist}`,
        href: `/admin/companies/${c.id}`,
      });
      if (companies.length >= 4) break;
    }
  }

  const areas: GlobalSearchResultItem[] = [];
  for (const a of db.areas) {
    if (
      a.name.toLowerCase().includes(q) ||
      a.sector.toLowerCase().includes(q)
    ) {
      const dist = DISTRICT_MAP[a.districtId]?.name ?? '';
      areas.push({
        id: a.id,
        kind: 'area',
        title: a.name,
        subtitle: `${dist} · ${a.sector} (${a.binCount} bins)`,
        href: `/admin/areas?search=${encodeURIComponent(a.name)}`,
      });
      if (areas.length >= 4) break;
    }
  }

  const bins: GlobalSearchResultItem[] = [];
  for (const b of db.bins) {
    if (b.code.toLowerCase().includes(q)) {
      const area = b.areaId ? areaById.get(b.areaId) : undefined;
      bins.push({
        id: b.id,
        kind: 'bin',
        title: b.code,
        subtitle: `${area?.name ?? 'Unassigned'} · ${b.fillPct}% fill`,
        href: `/admin/bins?search=${encodeURIComponent(b.code)}`,
      });
      if (bins.length >= 4) break;
    }
  }

  return { users, companies, areas, bins };
}

