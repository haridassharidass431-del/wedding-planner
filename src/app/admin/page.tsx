import Link from "next/link";
import { Suspense } from "react";
import { getServerAuthContext, hasRole } from "@/lib/auth/guards";
import { isSupabaseConfigured } from "@/lib/env";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";
import type {
  AdminCommissionRow,
  AdminPaymentRow,
  AdminRefundRow,
  AdminSubscriptionRow,
  AdminTransactionRow,
} from "@/components/admin/AdminFinancePanel";
import type {
  AdminBookingFullRow,
  AdminCategoryRow,
  AdminLocationRow,
  AdminReviewFullRow,
} from "@/components/admin/AdminGovernancePanels";
import type {
  SupportTicketItem,
  VendorMediaItem,
  VendorVerificationItem,
} from "@/types/domain";

export const dynamic = "force-dynamic";

export interface AdminVendorFullRow {
  id: string;
  business_name_en: string;
  business_name_ta: string | null;
  category: string;
  district: string;
  town_city: string | null;
  address: string | null;
  contact_email: string;
  contact_mobile: string | null;
  capacity_seating: number | null;
  capacity_dining: number | null;
  starting_price_inr: number;
  description_en: string | null;
  approval_status: string;
  approval_notes: string | null;
  is_featured: boolean;
  created_at: string;
}

export interface AdminCustomerFullRow {
  id: string;
  full_name: string | null;
  email: string | null;
  mobile_number: string | null;
  role: string;
  email_verified: boolean;
  mobile_verified: boolean;
  is_active: boolean;
  district: string | null;
  created_at: string;
}

export interface AdminLogRow {
  id: number;
  actor_role: string | null;
  action: string;
  entity_type: string;
  created_at: string;
}

export default async function AdminPage() {
  const supabaseReady = isSupabaseConfigured();
  const authCtx = await getServerAuthContext();
  const authorized = hasRole(authCtx, ["admin", "staff"]);
  const roleLabel = authCtx
    ? authCtx.profile.role.toUpperCase()
    : "Protected";

  if (!supabaseReady) {
    return (
      <div className="mx-auto max-w-xl rounded-3xl border border-[#C9A24A]/50 bg-white p-8 text-center shadow-xs">
        <h1 className="font-display text-2xl font-bold text-[#29221E]">
          HAVENTRA Admin Console (Locked)
        </h1>
        <p className="mt-2 text-xs leading-relaxed text-[#5E524C]">
          Connect Supabase environment variables in <code>.env.local</code> and sign in via the dedicated Admin Login route to access governance controls.
        </p>
        <Link
          href="/admin/login"
          className="mt-5 inline-flex min-h-[44px] items-center rounded-xl bg-[#8B1428] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#6E0F1F]"
        >
          Go to Admin Login
        </Link>
      </div>
    );
  }

  let vendors: AdminVendorFullRow[] = [];
  let verifications: VendorVerificationItem[] = [];
  let customers: AdminCustomerFullRow[] = [];
  let bookings: AdminBookingFullRow[] = [];
  let logs: AdminLogRow[] = [];
  let tickets: SupportTicketItem[] = [];
  let mediaQueue: VendorMediaItem[] = [];
  let reviews: AdminReviewFullRow[] = [];
  let eventCategories: AdminCategoryRow[] = [];
  let serviceCategories: AdminCategoryRow[] = [];
  let locations: AdminLocationRow[] = [];
  let payments: AdminPaymentRow[] = [];
  let transactions: AdminTransactionRow[] = [];
  let refunds: AdminRefundRow[] = [];
  let commissions: AdminCommissionRow[] = [];
  let subscriptions: AdminSubscriptionRow[] = [];
  let commissionPct = 5;
  let launchDistrict = "thiruvarur";

  if (authorized) {
    const adminClient = createSupabaseAdminClient();
    if (adminClient) {
      const [
        { data: vData },
        { data: verifData },
        { data: cData },
        { data: bData },
        { data: lData },
        { data: tData },
        { data: mData },
        { data: rData },
        { data: ecData },
        { data: scData },
        { data: locData },
        { data: pData },
        { data: txData },
        { data: refData },
        { data: commData },
        { data: subData },
        { data: sData },
      ] = await Promise.all([
        adminClient
          .from("vendors")
          .select(
            "id, business_name_en, business_name_ta, category, district, town_city, address, contact_email, contact_mobile, capacity_seating, capacity_dining, starting_price_inr, description_en, approval_status, approval_notes, is_featured, created_at"
          )
          .order("created_at", { ascending: false })
          .limit(200),
        adminClient
          .from("vendor_verifications")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(200),
        adminClient
          .from("profiles")
          .select(
            "id, full_name, email, mobile_number, role, email_verified, mobile_verified, is_active, district, created_at"
          )
          .order("created_at", { ascending: false })
          .limit(200),
        adminClient
          .from("bookings")
          .select(
            "id, booking_reference, customer_id, vendor_id, event_type, district, event_date, total_amount_inr, status, customer_notes, vendor_notes, cancellation_reason, created_at"
          )
          .order("created_at", { ascending: false })
          .limit(200),
        adminClient
          .from("activity_logs")
          .select("id, actor_role, action, entity_type, created_at")
          .order("created_at", { ascending: false })
          .limit(100),
        adminClient
          .from("support_tickets")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(100),
        adminClient
          .from("vendor_media")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(100),
        adminClient
          .from("reviews")
          .select("id, vendor_id, rating, comment_en, vendor_reply, is_published, created_at")
          .order("created_at", { ascending: false })
          .limit(100),
        adminClient.from("event_categories").select("*").order("display_order"),
        adminClient.from("service_categories").select("*").order("display_order"),
        adminClient.from("locations").select("*").order("district_en").limit(200),
        adminClient
          .from("payments")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(100),
        adminClient
          .from("transactions")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(100),
        adminClient
          .from("refunds")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(100),
        adminClient
          .from("commissions")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(100),
        adminClient
          .from("subscriptions")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(100),
        adminClient.from("platform_settings").select("key, value"),
      ]);

      vendors = (vData as AdminVendorFullRow[] | null) ?? [];
      verifications = (verifData as VendorVerificationItem[] | null) ?? [];
      customers = (cData as AdminCustomerFullRow[] | null) ?? [];
      bookings = (bData as AdminBookingFullRow[] | null) ?? [];
      logs = (lData as AdminLogRow[] | null) ?? [];
      tickets = (tData as SupportTicketItem[] | null) ?? [];
      mediaQueue = (mData as VendorMediaItem[] | null) ?? [];
      reviews = (rData as AdminReviewFullRow[] | null) ?? [];
      eventCategories = (ecData as AdminCategoryRow[] | null) ?? [];
      serviceCategories = (scData as AdminCategoryRow[] | null) ?? [];
      locations = (locData as AdminLocationRow[] | null) ?? [];
      payments = (pData as AdminPaymentRow[] | null) ?? [];
      transactions = (txData as AdminTransactionRow[] | null) ?? [];
      refunds = (refData as AdminRefundRow[] | null) ?? [];
      commissions = (commData as AdminCommissionRow[] | null) ?? [];
      subscriptions = (subData as AdminSubscriptionRow[] | null) ?? [];

      for (const row of sData ?? []) {
        if (
          row.key === "default_commission_rate_pct" &&
          typeof row.value === "number"
        ) {
          commissionPct = row.value;
        }
        if (row.key === "launch_district" && typeof row.value === "string") {
          launchDistrict = row.value;
        }
      }
    }
  }

  return (
    <Suspense fallback={null}>
      <AdminDashboardClient
        authorized={authorized}
        roleLabel={roleLabel}
        initialVendors={vendors}
        initialVerifications={verifications}
        initialCustomers={customers}
        initialBookings={bookings}
        initialLogs={logs}
        initialTickets={tickets}
        initialMediaQueue={mediaQueue}
        initialReviews={reviews}
        initialEventCategories={eventCategories}
        initialServiceCategories={serviceCategories}
        initialLocations={locations}
        initialPayments={payments}
        initialTransactions={transactions}
        initialRefunds={refunds}
        initialCommissions={commissions}
        initialSubscriptions={subscriptions}
        initialCommissionPct={commissionPct}
        initialLaunchDistrict={launchDistrict}
      />
    </Suspense>
  );
}
