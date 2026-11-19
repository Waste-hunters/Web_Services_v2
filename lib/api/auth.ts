import type { AdminSession, Role } from "@/types/admin";
import { request } from "@/lib/backend/client";
import { ApiError } from "@/lib/backend/errors";

export const SESSION_STORAGE_KEY = "wastrica.session";
export interface BackendIdentity {
  id: string;
  email: string;
  role: string;
  company_id: string | null;
  location_id: string | null;
  full_name: string | null;
  email_verified: boolean;
}
const roles: Record<string, Role> = {
  platform_admin: "admin",
  district_admin: "district",
  developer_admin: "developer",
  collector_admin: "company",
  collector_driver: "driver",
  buyer_admin: "buyer",
};
function sessionFor(user: BackendIdentity): AdminSession {
  return {
    userId: user.id,
    email: user.email,
    name: user.full_name || user.email,
    role: roles[user.role] ?? "organization",
    organizationId: user.company_id ?? undefined,
    companyId: user.company_id ?? undefined,
    backendRole: user.role,
    locationId: user.location_id,
    emailVerified: user.email_verified,
    mustChangePassword: false,
    rememberMe: false,
    signedInAt: new Date().toISOString(),
  };
}
export async function currentSession(
  signal?: AbortSignal,
): Promise<AdminSession | null> {
  try {
    return sessionFor(
      (await request<{ data: BackendIdentity }>("/api/session", { signal }))
        .data,
    );
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) return null;
    throw error;
  }
}
export async function loginAdmin(input: {
  email: string;
  password: string;
  rememberMe: boolean;
}): Promise<AdminSession> {
  return sessionFor(
    (
      await request<{ data: BackendIdentity }>("/api/session", {
        method: "POST",
        body: JSON.stringify(input),
      })
    ).data,
  );
}
export async function changeAdminPassword(input: {
  userId: string;
  currentPassword: string;
  newPassword: string;
}): Promise<void> {
  await request("/api/backend/v1/auth/current-user/password-changes", {
    method: "POST",
    body: JSON.stringify({
      current_password: input.currentPassword,
      new_password: input.newPassword,
    }),
  });
}
