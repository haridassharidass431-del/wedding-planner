import "server-only";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";
import { getPublicEnv } from "@/lib/env";

/**
 * Server-only Supabase client using SUPABASE_SERVICE_ROLE_KEY.
 * Strictly forbidden in client components or browser bundles.
 * Only invoke after explicit server-side RBAC and Zod validation.
 */
export function createSupabaseAdminClient() {
  const { supabaseUrl } = getPublicEnv();
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";

  if (
    !supabaseUrl.startsWith("https://") ||
    supabaseUrl.includes("your-project-ref") ||
    serviceRoleKey.length < 20 ||
    serviceRoleKey.includes("your-supabase-service-role-key")
  ) {
    return null;
  }

  return createClient<Database>(supabaseUrl, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
