// TODO(backend): Replace mock auth endpoints with POST /api/auth/login and POST /api/auth/change-password.

import { simulateNetwork } from './client';
import { getStore, mutateStore } from '@/lib/mock/store';
import type { AdminSession } from '@/types/admin';

export const SESSION_STORAGE_KEY = 'wastrica.session';

const DEMO_ADMIN_PASSWORD_KEY = 'wastrica.admin.demoPassword';

function getAdminPassword(): string {
  if (typeof window === 'undefined') return 'Admin@12345';
  return localStorage.getItem(DEMO_ADMIN_PASSWORD_KEY) || 'Admin@12345';
}

export async function loginAdmin(input: {
  email: string;
  password: string;
  rememberMe: boolean;
}): Promise<AdminSession> {
  await simulateNetwork(280, 520);

  const email = input.email.trim().toLowerCase();
  const db = getStore();

  // Primary demo admin account
  if (email === 'admin@wastrica.rw' || email === 'admin@wastrica.io') {
    const validPasswords = [getAdminPassword(), 'Admin@12345', 'password'];
    if (!validPasswords.includes(input.password)) {
      throw new Error('Invalid email or password. Try admin@wastrica.rw / Admin@12345.');
    }
    const adminUser = db.users.find((u) => u.email.toLowerCase() === 'admin@wastrica.rw') ?? db.users[0];
    const session: AdminSession = {
      userId: adminUser.id,
      name: adminUser.name,
      email: adminUser.email,
      role: 'admin',
      mustChangePassword: adminUser.mustChangePassword,
      rememberMe: input.rememberMe,
      signedInAt: new Date().toISOString(),
    };
    return session;
  }

  // Primary demo company portal account
  if (email === 'company@wastrica.rw' || email === 'agruin@wastrica.com') {
    const validPasswords = ['Company@12345', '12345678', getAdminPassword()];
    if (!validPasswords.includes(input.password)) {
      throw new Error('Invalid email or password. Try company@wastrica.rw / Company@12345.');
    }
    const company = db.companies.find((c) => c.id === 'comp-002') ?? db.companies[0];
    return {
      userId: 'usr-company-001',
      name: 'Aline Uwase',
      email: 'company@wastrica.rw',
      role: 'company',
      companyId: company?.id ?? 'comp-002',
      companyName: company?.name ?? 'Kigali Green Collect Ltd',
      mustChangePassword: false,
      rememberMe: input.rememberMe,
      signedInAt: new Date().toISOString(),
    };
  }

  // Primary demo district (sector) portal account
  if (email === 'district@wastrica.rw' || email === 'agruni@wastrica.io') {
    const validPasswords = ['District@12345', '12345678', getAdminPassword()];
    if (!validPasswords.includes(input.password)) {
      throw new Error('Invalid email or password. Try district@wastrica.rw / District@12345.');
    }
    return {
      userId: 'usr-district-001',
      name: db.districtSettings?.officerName ?? 'Claudine Mukamana',
      email: 'district@wastrica.rw',
      role: 'district',
      districtId: db.districtSettings?.districtId ?? 'dist-gasabo',
      sector: db.districtSettings?.sectorName ?? 'Kimironko',
      mustChangePassword: false,
      rememberMe: input.rememberMe,
      signedInAt: new Date().toISOString(),
    };
  }

  // Admin-created district users stored in db.users
  const matchedDistrictUser = db.users.find(
    (u) => u.email.toLowerCase() === email && u.role === 'district' && u.status === 'active'
  );
  if (matchedDistrictUser) {
    const validPasswords = ['District@12345', 'Admin@12345', getAdminPassword()];
    if (!validPasswords.includes(input.password)) {
      throw new Error('Invalid password for this district officer account.');
    }
    return {
      userId: matchedDistrictUser.id,
      name: matchedDistrictUser.name,
      email: matchedDistrictUser.email,
      role: 'district',
      districtId: matchedDistrictUser.districtId ?? 'dist-gasabo',
      sector: matchedDistrictUser.sector ?? 'Kimironko',
      mustChangePassword: matchedDistrictUser.mustChangePassword,
      rememberMe: input.rememberMe,
      signedInAt: new Date().toISOString(),
    };
  }

  // Primary demo organization portal accounts
  if (email === 'organization@wastrica.rw' || email === 'serenahotel@wastrica.io') {
    const validPasswords = ['Organization@12345', '12345678', 'password', getAdminPassword()];
    if (!validPasswords.includes(input.password)) {
      throw new Error('Invalid email or password. Try organization@wastrica.rw / Organization@12345.');
    }
    const org = db.organizations?.find((o) => o.id === 'org-umutuzo') ?? db.organizations?.[0];
    const orgUser = db.users.find((u) => u.email === 'organization@wastrica.rw');
    if (orgUser?.status === 'suspended') {
      throw new Error('Your account has been suspended. Contact the administrator.');
    }
    return {
      userId: orgUser?.id ?? 'usr-org-001',
      name: orgUser?.name ?? 'Amina Ingabire',
      email: 'organization@wastrica.rw',
      role: 'organization',
      organizationId: org?.id ?? 'org-umutuzo',
      organizationName: org?.name ?? 'Umutuzo Grand Hotel',
      districtId: org?.districtId ?? 'dist-gasabo',
      sector: org?.sector ?? 'Kimironko',
      mustChangePassword: false,
      rememberMe: input.rememberMe,
      signedInAt: new Date().toISOString(),
    };
  }

  if (email === 'neworg@wastrica.rw') {
    const validPasswords = ['Organization@12345', '12345678', getAdminPassword()];
    if (!validPasswords.includes(input.password)) {
      throw new Error('Invalid email or password. Try neworg@wastrica.rw / Organization@12345.');
    }
    const org = db.organizations?.find((o) => o.id === 'org-pending-001');
    const orgUser = db.users.find((u) => u.email === 'neworg@wastrica.rw');
    if (orgUser?.status === 'suspended') {
      throw new Error('Your account has been suspended. Contact the administrator.');
    }
    return {
      userId: orgUser?.id ?? 'usr-org-pending',
      name: orgUser?.name ?? 'Jean Bosco Nshimiyimana',
      email: 'neworg@wastrica.rw',
      role: 'organization',
      organizationId: org?.id ?? 'org-pending-001',
      organizationName: org?.name ?? 'Kigali Logistics Hub Ltd',
      districtId: org?.districtId ?? 'dist-gasabo',
      sector: org?.sector ?? 'Remera',
      mustChangePassword: false,
      rememberMe: input.rememberMe,
      signedInAt: new Date().toISOString(),
    };
  }

  // Any organization team user stored in db.users
  const matchedOrgUser = db.users.find((u) => u.email.toLowerCase() === email && u.role === 'organization');
  if (matchedOrgUser) {
    if (matchedOrgUser.status === 'suspended') {
      throw new Error('Your account has been suspended. Contact the administrator.');
    }
    const validPasswords = ['Organization@12345', '12345678', 'password', getAdminPassword()];
    if (!validPasswords.includes(input.password)) {
      throw new Error('Invalid password for this organization account.');
    }
    const org = db.organizations?.find((o) => o.id === matchedOrgUser.organizationId);
    return {
      userId: matchedOrgUser.id,
      name: matchedOrgUser.name,
      email: matchedOrgUser.email,
      role: 'organization',
      organizationId: matchedOrgUser.organizationId ?? 'org-umutuzo',
      organizationName: org?.name ?? matchedOrgUser.organizationName ?? 'Umutuzo Grand Hotel',
      districtId: org?.districtId ?? 'dist-gasabo',
      sector: org?.sector ?? 'Kimironko',
      mustChangePassword: matchedOrgUser.mustChangePassword,
      rememberMe: input.rememberMe,
      signedInAt: new Date().toISOString(),
    };
  }

  // Primary demo buyer portal accounts
  if (email === 'buyer@wastrica.rw') {
    const validPasswords = ['Buyer@12345', '12345678', 'password', getAdminPassword()];
    if (!validPasswords.includes(input.password)) {
      throw new Error('Invalid email or password. Try buyer@wastrica.rw / Buyer@12345.');
    }
    const buyer = db.buyers?.find((b) => b.id === 'byr-001') ?? db.buyers?.[0];
    const buyerUser = db.users.find((u) => u.email === 'buyer@wastrica.rw');
    if (buyerUser?.status === 'suspended') {
      throw new Error('Your account has been suspended. Contact the administrator.');
    }
    return {
      userId: buyerUser?.id ?? 'usr-buyer-001',
      name: buyerUser?.name ?? 'Jean Paul Nkurunziza',
      email: 'buyer@wastrica.rw',
      role: 'buyer',
      buyerId: buyer?.id ?? 'byr-001',
      buyerCompanyName: buyer?.companyName ?? 'Isoko Recycling Ltd',
      districtId: buyer?.location?.districtId ?? 'dist-gasabo',
      sector: buyer?.location?.sector ?? 'Gisozi',
      mustChangePassword: false,
      rememberMe: input.rememberMe,
      signedInAt: new Date().toISOString(),
    };
  }

  if (email === 'newbuyer@wastrica.rw') {
    const validPasswords = ['Buyer@12345', '12345678', getAdminPassword()];
    if (!validPasswords.includes(input.password)) {
      throw new Error('Invalid email or password. Try newbuyer@wastrica.rw / Buyer@12345.');
    }
    const buyer = db.buyers?.find((b) => b.id === 'byr-002');
    const buyerUser = db.users.find((u) => u.email === 'newbuyer@wastrica.rw');
    if (buyerUser?.status === 'suspended') {
      throw new Error('Your account has been suspended. Contact the administrator.');
    }
    return {
      userId: buyerUser?.id ?? 'usr-buyer-002',
      name: buyerUser?.name ?? 'Diane Uwase',
      email: 'newbuyer@wastrica.rw',
      role: 'buyer',
      buyerId: buyer?.id ?? 'byr-002',
      buyerCompanyName: buyer?.companyName ?? 'EcoPlast Rwanda Ltd',
      districtId: buyer?.location?.districtId ?? 'dist-kicukiro',
      sector: buyer?.location?.sector ?? 'Gikondo',
      mustChangePassword: false,
      rememberMe: input.rememberMe,
      signedInAt: new Date().toISOString(),
    };
  }

  // Any buyer team user stored in db.users
  const matchedBuyerUser = db.users.find((u) => u.email.toLowerCase() === email && u.role === 'buyer');
  if (matchedBuyerUser) {
    if (matchedBuyerUser.status === 'suspended') {
      throw new Error('Your account has been suspended. Contact the administrator.');
    }
    const validPasswords = ['Buyer@12345', '12345678', 'password', getAdminPassword()];
    if (!validPasswords.includes(input.password)) {
      throw new Error('Invalid password for this buyer account.');
    }
    const buyer = db.buyers?.find((b) => b.id === matchedBuyerUser.buyerId);
    return {
      userId: matchedBuyerUser.id,
      name: matchedBuyerUser.name,
      email: matchedBuyerUser.email,
      role: 'buyer',
      buyerId: matchedBuyerUser.buyerId ?? 'byr-001',
      buyerCompanyName: buyer?.companyName ?? matchedBuyerUser.buyerCompanyName ?? 'Isoko Recycling Ltd',
      districtId: buyer?.location?.districtId ?? 'dist-gasabo',
      sector: buyer?.location?.sector ?? 'Gisozi',
      mustChangePassword: matchedBuyerUser.mustChangePassword,
      rememberMe: input.rememberMe,
      signedInAt: new Date().toISOString(),
    };
  }

  // Primary demo developer portal account
  if (email === 'developer@wastrica.rw') {
    const validPasswords = ['Developer@12345', '12345678', 'password', getAdminPassword()];
    if (!validPasswords.includes(input.password)) {
      throw new Error('Invalid email or password. Try developer@wastrica.rw / Developer@12345.');
    }
    const devUser = db.users.find((u) => u.email === 'developer@wastrica.rw');
    if (devUser?.status === 'suspended') {
      throw new Error('Your account has been suspended. Contact the administrator.');
    }
    return {
      userId: devUser?.id ?? 'usr-dev-001',
      name: devUser?.name ?? 'Didier Habimana',
      email: 'developer@wastrica.rw',
      role: 'developer',
      mustChangePassword: false,
      rememberMe: input.rememberMe,
      signedInAt: new Date().toISOString(),
    };
  }

  // Any developer team user stored in db.users
  const matchedDevUser = db.users.find((u) => u.email.toLowerCase() === email && u.role === 'developer');
  if (matchedDevUser) {
    if (matchedDevUser.status === 'suspended') {
      throw new Error('Your account has been suspended. Contact the administrator.');
    }
    const validPasswords = ['Developer@12345', '12345678', 'password', getAdminPassword()];
    if (!validPasswords.includes(input.password)) {
      throw new Error('Invalid password for this developer account.');
    }
    return {
      userId: matchedDevUser.id,
      name: matchedDevUser.name,
      email: matchedDevUser.email,
      role: 'developer',
      mustChangePassword: matchedDevUser.mustChangePassword,
      rememberMe: input.rememberMe,
      signedInAt: new Date().toISOString(),
    };
  }

  // First-login test account
  if (email === 'pending.admin@wastrica.rw' && input.password === 'Admin@12345') {
    const pendingUser = db.users.find((u) => u.email === 'pending.admin@wastrica.rw');
    return {
      userId: pendingUser?.id ?? 'usr-0002',
      name: pendingUser?.name ?? 'Claudine Uwimana',
      email: 'pending.admin@wastrica.rw',
      role: 'admin',
      mustChangePassword: pendingUser?.mustChangePassword ?? true,
      rememberMe: input.rememberMe,
      signedInAt: new Date().toISOString(),
    };
  }

  throw new Error(
    'Invalid email or password. Try admin@wastrica.rw, company@wastrica.rw, or district@wastrica.rw.'
  );
}

export async function changeAdminPassword(input: {
  userId: string;
  currentPassword: string;
  newPassword: string;
}): Promise<void> {
  await simulateNetwork(300, 550);

  if (input.currentPassword !== getAdminPassword() && input.currentPassword !== 'Admin@12345') {
    throw new Error('Current password is incorrect.');
  }

  if (typeof window !== 'undefined') {
    localStorage.setItem(DEMO_ADMIN_PASSWORD_KEY, input.newPassword);
  }

  mutateStore((db) => {
    const user = db.users.find((u) => u.id === input.userId);
    if (user) {
      user.mustChangePassword = false;
    }
  });
}

