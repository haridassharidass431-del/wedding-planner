import { getServerAuthContext } from "@/lib/auth/guards";
import { isSupabaseConfigured } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { VendorRegisterClient } from "@/components/vendor/VendorRegisterClient";

export const dynamic = "force-dynamic";

export default async function VendorRegisterPage() {
  const supabaseReady = isSupabaseConfigured();
  const authCtx = await getServerAuthContext();

  let existingVendorStatus: "none" | "pending" | "approved" | "rejected" | "suspended" =
    "none";

  if (supabaseReady && authCtx) {
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      const { data: existing } = await supabase
        .from("vendors")
        .select("approval_status")
        .eq("owner_id", authCtx.userId)
        .maybeSingle();

      if (existing?.approval_status) {
        existingVendorStatus = existing.approval_status;
      }
    }
  }

  return (
    <VendorRegisterClient
      supabaseReady={supabaseReady}
      isAuthenticated={Boolean(authCtx)}
      emailVerified={Boolean(authCtx?.profile.email_verified)}
      mobileVerified={Boolean(authCtx?.profile.mobile_verified)}
      existingVendorStatus={existingVendorStatus}
      initialOwnerName={authCtx?.profile.full_name ?? ""}
      initialEmail={authCtx?.profile.email ?? ""}
      initialMobile={authCtx?.profile.mobile_number ?? ""}
    />
  );
}
