import { getStore, mutateStore } from '@/lib/mock/store';
import { simulateNetwork } from '@/lib/api/client';
import { emitPortalEvent } from '@/lib/events/bus';
import type { WasteType, Bin } from '@/types/admin';
import type { Organization, OrgTeamUser, OrgRole } from '@/types/organization';

export async function getOrganizationProfile(orgId: string): Promise<Organization> {
  await simulateNetwork(100, 200);
  const store = getStore();
  const org = store.organizations?.find((o) => o.id === orgId) ?? store.organizations?.[0];
  if (!org) throw new Error('Organization not found');
  return org;
}

export async function updateOrganizationProfile(
  orgId: string,
  patch: Partial<Organization>
): Promise<Organization> {
  await simulateNetwork(200, 400);

  let updated: Organization | undefined;
  mutateStore((store) => {
    const org = store.organizations?.find((o) => o.id === orgId);
    if (!org) throw new Error('Organization not found');
    Object.assign(org, patch);
    updated = { ...org };
  });

  if (!updated) throw new Error('Organization not found');
  return updated;
}

export async function listOrganizationBins(orgId: string): Promise<Bin[]> {
  await simulateNetwork(150, 300);
  const store = getStore();
  return (store.bins ?? []).filter((b) => b.orgId === orgId);
}

export async function requestSmartBin(
  orgId: string,
  input: {
    locationLabel: string;
    wasteType: WasteType;
    capacityL: number;
    notes?: string;
  }
): Promise<{ success: boolean; message: string }> {
  await simulateNetwork(250, 500);
  const store = getStore();
  const org = store.organizations?.find((o) => o.id === orgId);

  emitPortalEvent(
    'bin.requested',
    {
      organizationId: orgId,
      organizationName: org?.name ?? 'Organization',
      wasteType: input.wasteType,
      capacityL: input.capacityL,
      requestedAt: new Date().toISOString(),
    },
    'organization'
  );

  return {
    success: true,
    message: `Bin request for ${input.locationLabel} (${input.capacityL}L) submitted to Wastrica municipal operations.`,
  };
}

export async function listOrganizationTeam(orgId: string): Promise<OrgTeamUser[]> {
  await simulateNetwork(100, 250);
  const store = getStore();
  return (store.orgTeamUsers ?? []).filter((u) => u.orgId === orgId);
}

export async function inviteTeamUser(
  orgId: string,
  input: {
    name: string;
    email: string;
    role: OrgRole;
    title: string;
  }
): Promise<OrgTeamUser> {
  await simulateNetwork(200, 400);

  const newUser: OrgTeamUser = {
    id: `usr-${Date.now()}`,
    orgId,
    name: input.name,
    email: input.email,
    role: input.role,
    title: input.title,
    status: 'active',
    joinedAt: new Date().toISOString(),
  };

  mutateStore((store) => {
    store.orgTeamUsers = store.orgTeamUsers ?? [];
    store.orgTeamUsers.push(newUser);
  });

  return newUser;
}

export async function removeTeamUser(userId: string): Promise<boolean> {
  await simulateNetwork(150, 300);

  let removed = false;
  mutateStore((store) => {
    const idx = (store.orgTeamUsers ?? []).findIndex((u) => u.id === userId);
    if (idx !== -1) {
      store.orgTeamUsers.splice(idx, 1);
      removed = true;
    }
  });

  return removed;
}

