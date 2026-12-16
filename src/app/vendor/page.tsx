import { getServerAuthContext } from "@/lib/auth/guards";
import { isSupabaseConfigured } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { VendorDashboardClient } from "@/components/vendor/VendorDashboardClient";
import type { BookingRecord, VendorServiceItem } from "@/types/domain";

export default async function VendorPage() {
  const supabaseReady = isSupabaseConfigured();
  const authCtx = await getServerAuthContext();

  let vendorId: string | null = null;
  let vendorName: string | null = null;
  let vendorStatus: "none" | "pending" | "approved" | "rejected" | "suspended" = "none";
  let services: VendorServiceItem[] = [];
  let availability: {
    id: string;
    available_date: string;
    status: "available" | "booked" | "blocked";
    note: string | null;
  }[] = [];
  let bookings: BookingRecord[] = [];
  let commissions: {
    id: string;
    gross_amount_inr: number;
    commission_rate_pct: number;
    commission_amount_inr: number;
    vendor_net_inr: number;
    settlement_status: string;
  }[] = [];
  let reviews: {
    id: string;
    rating: number;
    comment_en: string | null;
    vendor_reply: string | null;
    created_at: string;
  }[] = [];

  if (supabaseReady && authCtx) {
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      const { data: vendor } = await supabase
        .from("vendors")
        .select("id, business_name_en, approval_status")
        .eq("owner_id", authCtx.userId)
        .single();

      if (vendor) {
        vendorId = vendor.id;
        vendorName = vendor.business_name_en;
        vendorStatus = vendor.approval_status;

        const [
          { data: srvData },
          { data: availData },
          { data: bookData },
          { data: commData },
          { data: revData },
        ] = await Promise.all([
          supabase.from("services").select("*").eq("vendor_id", vendor.id),
          supabase
            .from("vendor_availability")
            .select("id, available_date, status, note")
            .eq("vendor_id", vendor.id)
            .order("available_date"),
          supabase
            .from("bookings")
            .select("*")
            .eq("vendor_id", vendor.id)
            .order("created_at", { ascending: false }),
          supabase
            .from("commissions")
            .select(
              "id, gross_amount_inr, commission_rate_pct, commission_amount_inr, vendor_net_inr, settlement_status"
            )
            .eq("vendor_id", vendor.id),
          supabase
            .from("reviews")
            .select("id, rating, comment_en, vendor_reply, created_at")
            .eq("vendor_id", vendor.id)
            .order("created_at", { ascending: false }),
        ]);

        services = srvData ?? [];
        availability = availData ?? [];
        bookings = bookData ?? [];
        commissions = commData ?? [];
        reviews = revData ?? [];
      }
    }
  }

  return (
    <VendorDashboardClient
      supabaseReady={supabaseReady}
      isAuthenticated={Boolean(authCtx)}
      vendorId={vendorId}
      vendorName={vendorName}
      vendorStatus={vendorStatus}
      initialServices={services}
      initialAvailability={availability}
      initialBookings={bookings}
      initialCommissions={commissions}
      initialReviews={reviews}
    />
  );
}
