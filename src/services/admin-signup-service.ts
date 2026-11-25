import { api } from "@/lib/apiClient";

/**
 * Self-service admin account creation (/create-admin). Backend: see
 * velvet-keys-be/app/api/v1/admin_signup.py.
 */

export function verifyAdminCreateCode(email: string, code: string): Promise<void> {
  return api.post("/admin-signup/verify-code", { email, code });
}

export function createAdminAccount(email: string, code: string, password: string): Promise<void> {
  return api.post("/admin-signup", { email, code, password });
}
