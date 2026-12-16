import { getServerAuthContext, hasRole } from "@/lib/auth/guards";
import { isSupabaseConfigured } from "@/lib/env";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";

export default async function AdminPage() {
  const supabaseReady = isSupabaseConfigured();
  const authCtx = await getServerAuthContext();
  const authorized = hasRole(authCtx, ["admin", "staff"]);
  const roleLabel = authCtx
    ? authCtx.profile.role.toUpperCase()
    : "RBAC Preview";

  let vendors: {
    id: string;
    business_name_en: string;
    category: string;
    district: string;
    approval_status: string;
    contact_email: string;
    starting_price_inr: number;
  }[] = [];
  let customers: {
    id: string;
    full_name: string | null;
    email: string | null;
    role: string;
    email_verified: boolean;
    mobile_verified: boolean;
    district: string | null;
  }[] = [];
  let bookings: {
    id: string;
    booking_reference: string;
    event_type: string;
    district: string;
    event_date: string;
    total_amount_inr: number;
    status: string;
  }[] = [];
  let logs: {
    id: number;
    actor_role: string | null;
    action: string;
    entity_type: string;
    created_at: string;
  }[] = [];
  let commissionPct = 5;
  let launchDistrict = "thiruvarur";

  if (supabaseReady && authorized) {
    const adminClient = createSupabaseAdminClient();
    if (adminClient) {
      const [
        { data: vData },
        { data: cData },
        { data: bData },
        { data: lData },
        { data: sData },
      ] = await Promise.all([
        adminClient
          .from("vendors")
          .select(
            "id, business_name_en, category, district, approval_status, contact_email, starting_price_inr"
          )
          .order("created_at", { ascending: false })
          .limit(50),
        adminClient
          .from("profiles")
          .select(
            "id, full_name, email, role, email_verified, mobile_verified, district"
          )
          .order("created_at", { ascending: false })
          .limit(50),
        adminClient
          .from("bookings")
          .select(
            "id, booking_reference, event_type, district, event_date, total_amount_inr, status"
          )
          .order("created_at", { ascending: false })
          .limit(50),
        adminClient
          .from("activity_logs")
          .select("id, actor_role, action, entity_type, created_at")
          .order("created_at", { ascending: false })
          .limit(50),
        adminClient.from("platform_settings").select("key, value"),
      ]);

      vendors = vData ?? [];
      customers = cData ?? [];
      bookings = bData ?? [];
      logs = lData ?? [];
      for (const row of sData ?? []) {
        if (row.key === "default_commission_rate_pct" && typeof row.value === "number") {
          commissionPct = row.value;
        }
        if (row.key === "launch_district" && typeof row.value === "string") {
          launchDistrict = row.value;
        }
      }
    }
  }

  return (
    <AdminDashboardClient
      supabaseReady={supabaseReady}
      authorized={authorized}
      roleLabel={roleLabel}
      initialVendors={vendors}
      initialCustomers={customers}
      initialBookings={bookings}
      initialLogs={logs}
      initialCommissionPct={commissionPct}
      initialLaunchDistrict={launchDistrict}
    />
  );
}
