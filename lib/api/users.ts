// TODO(backend): Replace with /api/admin/users endpoints.

import { simulateNetwork } from './client';
import { getStore, mutateStore } from '@/lib/mock/store';
import { emitPortalEvent } from '@/lib/events/bus';
import { generatePassword } from '@/lib/utils';
import type { PaginatedResult, Role, User, UserActivity, UserStatus } from '@/types/admin';

export interface ListUsersParams {
  search?: string;
  role?: Role | 'all';
  status?: UserStatus | 'all';
  districtId?: string;
  sort?: 'newest' | 'oldest' | 'name_asc' | 'name_desc' | 'created_asc' | 'created_desc';
  page?: number;
  pageSize?: number;
}

export interface UserStatusCounts {
  all: number;
  active: number;
  inactive: number;
  suspended: number;
}

export async function getUserStatusCounts(): Promise<UserStatusCounts> {
  await simulateNetwork(250, 380);
  const db = getStore();
  return {
    all: db.users.length,
    active: db.users.filter((u) => u.status === 'active').length,
    inactive: db.users.filter((u) => u.status === 'inactive').length,
    suspended: db.users.filter((u) => u.status === 'suspended').length,
  };
}

export async function listUsers(params: ListUsersParams = {}): Promise<PaginatedResult<User>> {
  await simulateNetwork(250, 480);

  const db = getStore();
  const page = params.page ?? 1;
  const pageSize = params.pageSize ?? 25;
  const query = (params.search ?? '').trim().toLowerCase();

  let items = db.users.filter((u) => {
    if (params.role && params.role !== 'all' && u.role !== params.role) return false;
    if (params.status && params.status !== 'all' && u.status !== params.status) return false;
    if (params.districtId && params.districtId !== 'all' && u.districtId !== params.districtId) {
      return false;
    }
    if (query) {
      const hit =
        u.name.toLowerCase().includes(query) ||
        u.email.toLowerCase().includes(query) ||
        u.phone.toLowerCase().includes(query);
      if (!hit) return false;
    }
    return true;
  });

  items = [...items].sort((a, b) => {
    switch (params.sort) {
      case 'oldest':
      case 'created_asc':
        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      case 'name_asc':
        return a.name.localeCompare(b.name);
      case 'name_desc':
        return b.name.localeCompare(a.name);
      case 'newest':
      case 'created_desc':
      default:
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    }
  });

  const total = items.length;
  const start = (page - 1) * pageSize;
  return {
    items: items.slice(start, start + pageSize),
    total,
    page,
    pageSize,
  };
}

export async function listAllFilteredUsers(params: Omit<ListUsersParams, 'page' | 'pageSize'>): Promise<User[]> {
  const result = await listUsers({ ...params, page: 1, pageSize: 10000 });
  return result.items;
}

export async function createDistrictUser(input: {
  name: string;
  email: string;
  phone: string;
  districtId: string;
  sector: string;
  password: string;
  mustChangePassword: boolean;
}): Promise<{ user: User; generatedPassword: string }> {
  await simulateNetwork(300, 550);

  const normalizedEmail = input.email.trim().toLowerCase();
  const db = getStore();
  if (db.users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
    throw new Error('An account with this email already exists.');
  }

  const newUser: User = {
    id: `usr-${Date.now()}`,
    name: input.name.trim(),
    email: normalizedEmail,
    phone: input.phone.trim(),
    role: 'district',
    status: 'active',
    districtId: input.districtId,
    sector: input.sector,
    createdAt: new Date().toISOString(),
    mustChangePassword: input.mustChangePassword,
  };

  mutateStore((store) => {
    store.users.unshift(newUser);
    const jun = store.userGrowthSeries.all[5];
    if (jun) jun.value += 1;
    const distJun = store.userGrowthSeries.district[5];
    if (distJun) distJun.value += 1;
  });

  emitPortalEvent('admin:user_created', {
    userId: newUser.id,
    role: newUser.role,
    districtId: newUser.districtId,
    sector: newUser.sector,
  });

  return { user: newUser, generatedPassword: input.password };
}

export async function updateUser(
  id: string,
  patch: Partial<Pick<User, 'name' | 'phone' | 'districtId' | 'sector' | 'status'>>
): Promise<User> {
  await simulateNetwork(250, 450);

  let updated: User | undefined;
  mutateStore((store) => {
    const idx = store.users.findIndex((u) => u.id === id);
    if (idx === -1) throw new Error('User not found.');
    store.users[idx] = { ...store.users[idx], ...patch };
    updated = store.users[idx];
  });
  if (!updated) throw new Error('User not found.');
  return updated;
}

export async function setUserStatus(id: string, status: UserStatus): Promise<User> {
  return updateUser(id, { status });
}

export async function resetUserPassword(id: string): Promise<{ user: User; newPassword: string }> {
  await simulateNetwork(280, 480);

  const db = getStore();
  const pwdLength = db.settings.security.generatedPasswordLength || 12;
  const newPassword = generatePassword(pwdLength);

  let updated: User | undefined;
  mutateStore((store) => {
    const user = store.users.find((u) => u.id === id);
    if (!user) throw new Error('User not found.');
    user.mustChangePassword = true;
    updated = { ...user };
  });
  if (!updated) throw new Error('User not found.');
  return { user: updated, newPassword };
}

export async function bulkUpdateUserStatus(ids: string[], status: UserStatus): Promise<number> {
  await simulateNetwork(300, 520);

  const idSet = new Set(ids);
  let count = 0;
  mutateStore((store) => {
    for (const user of store.users) {
      if (idSet.has(user.id)) {
        user.status = status;
        count += 1;
      }
    }
  });
  return count;
}

export function getMockUserActivities(user: User): UserActivity[] {
  const now = Date.now();
  return [
    {
      id: `${user.id}-act-1`,
      action: 'Signed in to portal',
      detail: `Authenticated via web browser (${user.role})`,
      timestamp: user.lastLoginAt ?? new Date(now - 3 * 3600_000).toISOString(),
    },
    {
      id: `${user.id}-act-2`,
      action: 'Updated profile contact details',
      detail: `Verified phone ${user.phone}`,
      timestamp: new Date(now - 2 * 86400_000).toISOString(),
    },
    {
      id: `${user.id}-act-3`,
      action: 'Exported monthly report',
      detail: 'Downloaded CSV summary',
      timestamp: new Date(now - 5 * 86400_000).toISOString(),
    },
    {
      id: `${user.id}-act-4`,
      action: 'Reviewed waste telemetry',
      detail: user.sector ? `Zone: ${user.sector}` : 'Platform overview',
      timestamp: new Date(now - 9 * 86400_000).toISOString(),
    },
    {
      id: `${user.id}-act-5`,
      action: 'Account provisioned',
      detail: 'Initial onboarding completed',
      timestamp: user.createdAt,
    },
  ];
}

