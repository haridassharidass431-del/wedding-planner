import { getServerAuthContext } from "@/lib/auth/guards";
import { isSupabaseConfigured } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { VendorDashboardClient } from "@/components/vendor/VendorDashboardClient";

export default async function VendorPage() {
  const supabaseReady = isSupabaseConfigured();
  const authCtx = await getServerAuthContext();
  let vendorStatus: "none" | "pending" | "approved" | "rejected" | "suspended" = "none";

  if (supabaseReady && authCtx) {
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      const { data } = await supabase
        .from("vendors")
        .select("approval_status")
        .eq("owner_id", authCtx.userId)
        .single();
      if (data?.approval_status) {
        vendorStatus = data.approval_status;
      }
    }
  }

  return (
    <VendorDashboardClient
      supabaseReady={supabaseReady}
      isAuthenticated={Boolean(authCtx)}
      vendorStatus={vendorStatus}
    />
  );
}
