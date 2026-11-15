// TODO(backend): Replace with /api/admin/companies endpoints.

import { simulateNetwork } from './client';
import { getStore, mutateStore } from '@/lib/mock/store';
import type { Company, PaginatedResult, WasteType } from '@/types/admin';

export interface ListCompaniesParams {
  search?: string;
  districtId?: string;
  wasteTypes?: WasteType[];
  verification?: 'all' | 'verified' | 'pending' | 'rejected';
  status?: 'all' | 'active' | 'deactivated';
  page?: number;
  pageSize?: number;
}

export interface CompanySummaryStats {
  total: number;
  verified: number;
  pending: number;
  deactivated: number;
}

export async function getCompanyStatsSummary(): Promise<CompanySummaryStats> {
  await simulateNetwork(250, 380);
  const db = getStore();
  return {
    total: db.companies.length,
    verified: db.companies.filter((c) => c.verification === 'verified' && c.status === 'active').length,
    pending: db.companies.filter((c) => c.verification === 'pending').length,
    deactivated: db.companies.filter((c) => c.status === 'deactivated').length,
  };
}

export async function listCompanies(
  params: ListCompaniesParams = {}
): Promise<PaginatedResult<Company>> {
  await simulateNetwork(250, 480);

  const db = getStore();
  const page = params.page ?? 1;
  const pageSize = params.pageSize ?? 25;
  const query = (params.search ?? '').trim().toLowerCase();

  const items = db.companies.filter((c) => {
    if (params.districtId && params.districtId !== 'all' && c.districtId !== params.districtId) {
      return false;
    }
    if (params.verification && params.verification !== 'all' && c.verification !== params.verification) {
      return false;
    }
    if (params.status && params.status !== 'all' && c.status !== params.status) {
      return false;
    }
    if (params.wasteTypes && params.wasteTypes.length > 0) {
      const hasMatch = params.wasteTypes.some((wt) => c.wasteTypes.includes(wt));
      if (!hasMatch) return false;
    }
    if (query) {
      const hit =
        c.name.toLowerCase().includes(query) ||
        c.registrationNo.toLowerCase().includes(query) ||
        c.contactEmail.toLowerCase().includes(query) ||
        c.contactName.toLowerCase().includes(query);
      if (!hit) return false;
    }
    return true;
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

export async function getCompanyById(id: string): Promise<Company> {
  await simulateNetwork(250, 450);
  const db = getStore();
  const company = db.companies.find((c) => c.id === id);
  if (!company) throw new Error('Company not found.');
  return company;
}

export interface CreateCompanyInput {
  name: string;
  registrationNo: string;
  tin?: string;
  description?: string;
  districtId: string;
  sector: string;
  address: string;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  wasteTypes: WasteType[];
  password: string;
  mustChangePassword: boolean;
}

export async function createCompany(
  input: CreateCompanyInput
): Promise<{ company: Company; generatedPassword: string }> {
  await simulateNetwork(320, 560);

  const db = getStore();
  const normalizedEmail = input.contactEmail.trim().toLowerCase();
  if (
    db.companies.some((c) => c.contactEmail.toLowerCase() === normalizedEmail) ||
    db.users.some((u) => u.email.toLowerCase() === normalizedEmail)
  ) {
    throw new Error('A company or user with this email already exists.');
  }

  const now = new Date().toISOString();
  const companyId = `comp-${Date.now()}`;
  const company: Company = {
    id: companyId,
    name: input.name.trim(),
    registrationNo: input.registrationNo.trim(),
    tin: input.tin?.trim() || undefined,
    description: input.description?.trim() || undefined,
    districtId: input.districtId,
    sector: input.sector,
    address: input.address.trim(),
    contactName: input.contactName.trim(),
    contactEmail: normalizedEmail,
    contactPhone: input.contactPhone.trim(),
    wasteTypes: input.wasteTypes,
    verification: 'pending',
    status: 'active',
    drivers: 0,
    collectionsThisMonth: 0,
    collectionsPrevMonth: 0,
    collectionsTotal: 0,
    onTimeRate: 100,
    monthlyCollections: [
      { month: 'Jan', count: 0 },
      { month: 'Feb', count: 0 },
      { month: 'Mar', count: 0 },
      { month: 'Apr', count: 0 },
      { month: 'May', count: 0 },
      { month: 'Jun', count: 0 },
    ],
    driverList: [],
    activities: [
      {
        id: `act-${Date.now()}`,
        title: 'Company registered',
        description: 'Created by Admin; awaiting verification review.',
        timestamp: now,
      },
    ],
    createdAt: now,
  };

  mutateStore((store) => {
    store.companies.unshift(company);
    store.users.unshift({
      id: `usr-${Date.now()}`,
      name: input.contactName.trim(),
      email: normalizedEmail,
      phone: input.contactPhone.trim(),
      role: 'company',
      status: 'active',
      companyId,
      createdAt: now,
      mustChangePassword: input.mustChangePassword,
    });
  });

  return { company, generatedPassword: input.password };
}

export async function updateCompany(
  id: string,
  patch: Partial<
    Pick<
      Company,
      | 'name'
      | 'registrationNo'
      | 'tin'
      | 'description'
      | 'districtId'
      | 'sector'
      | 'address'
      | 'contactName'
      | 'contactEmail'
      | 'contactPhone'
      | 'wasteTypes'
    >
  >
): Promise<Company> {
  await simulateNetwork(260, 480);

  let updated: Company | undefined;
  mutateStore((store) => {
    const company = store.companies.find((c) => c.id === id);
    if (!company) throw new Error('Company not found.');
    Object.assign(company, patch);
    company.activities.unshift({
      id: `act-${Date.now()}`,
      title: 'Profile updated',
      description: 'Company metadata updated by Admin.',
      timestamp: new Date().toISOString(),
    });
    updated = { ...company };
  });
  if (!updated) throw new Error('Company not found.');
  return updated;
}

export async function setCompanyVerification(
  id: string,
  verification: 'verified' | 'rejected'
): Promise<Company> {
  await simulateNetwork(280, 460);

  let updated: Company | undefined;
  mutateStore((store) => {
    const company = store.companies.find((c) => c.id === id);
    if (!company) throw new Error('Company not found.');
    company.verification = verification;
    company.activities.unshift({
      id: `act-${Date.now()}`,
      title: verification === 'verified' ? 'Company verified' : 'Verification rejected',
      description:
        verification === 'verified'
          ? 'Approved by Eric Mugisha for platform operations.'
          : 'Marked rejected pending updated compliance documents.',
      timestamp: new Date().toISOString(),
    });
    updated = { ...company };
  });
  if (!updated) throw new Error('Company not found.');
  return updated;
}

export async function setCompanyStatus(
  id: string,
  status: 'active' | 'deactivated'
): Promise<Company> {
  await simulateNetwork(280, 480);

  let updated: Company | undefined;
  mutateStore((store) => {
    const company = store.companies.find((c) => c.id === id);
    if (!company) throw new Error('Company not found.');
    company.status = status;
    company.activities.unshift({
      id: `act-${Date.now()}`,
      title: status === 'deactivated' ? 'Company deactivated' : 'Company reactivated',
      description:
        status === 'deactivated'
          ? 'Route access suspended for all assigned drivers.'
          : 'Route access restored by Admin.',
      timestamp: new Date().toISOString(),
    });
    updated = { ...company };
  });
  if (!updated) throw new Error('Company not found.');
  return updated;
}

