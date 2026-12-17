import { isSupabaseConfigured } from "@/lib/env";
import { AdminLoginClient } from "@/components/admin/AdminLoginClient";

export default function AdminLoginPage() {
  return <AdminLoginClient supabaseReady={isSupabaseConfigured()} />;
}
