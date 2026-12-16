import { getServerAuthContext } from "@/lib/auth/guards";
import { isSupabaseConfigured } from "@/lib/env";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";

export default async function AdminPage() {
  const supabaseReady = isSupabaseConfigured();
  const authCtx = await getServerAuthContext();
  const roleLabel = authCtx
    ? authCtx.profile.role.toUpperCase()
    : "RBAC Preview";

  return (
    <AdminDashboardClient
      supabaseReady={supabaseReady}
      roleLabel={roleLabel}
    />
  );
}
