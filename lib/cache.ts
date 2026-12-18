// Client-side cache for employer lookups so a job list of 20 jobs doesn't
// fire 20 duplicate GET /employers/{user}/ requests.
const employerCache = new Map<string, Promise<EmployerProfile | null>>();

export interface EmployerProfile {
  user: string;
  company_name: string;
  company_description?: string | null;
  website?: string | null;
}

import { EmployerService } from "@/lib/services/employer";

export async function getCachedEmployer(
  userId: string
): Promise<EmployerProfile | null> {
  if (!userId) return null;

  const existing = employerCache.get(userId);
  if (existing) return existing;

  const promise = EmployerService.getProfile(userId)
    .then((e) => ({
      user: e.user,
      company_name: e.company_name,
      company_description: e.company_description ?? null,
      website: e.website ?? null,
    }))
    .catch(() => null);

  employerCache.set(userId, promise);
  return promise;
}

export function clearEmployerCache() {
  employerCache.clear();
}
