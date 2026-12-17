import { getServerAuthContext } from "@/lib/auth/guards";
import { isSupabaseConfigured } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { ReviewsClient, type CustomerReviewItem } from "@/components/customer/ReviewsClient";
import type { BookingRecord } from "@/types/domain";

export const dynamic = "force-dynamic";

export default async function CustomerReviewsPage() {
  const supabaseReady = isSupabaseConfigured();
  const authCtx = await getServerAuthContext();

  let reviews: CustomerReviewItem[] = [];
  let pendingReviewBookings: BookingRecord[] = [];

  if (supabaseReady && authCtx) {
    try {
      const supabase = await createSupabaseServerClient();
      if (supabase) {
        const [revRes, completedRes] = await Promise.all([
          supabase
            .from("reviews")
            .select(
              "id, booking_id, vendor_id, rating, comment_en, comment_ta, vendor_reply, created_at, vendors(slug, business_name_en, business_name_ta, district)"
            )
            .eq("customer_id", authCtx.userId)
            .order("created_at", { ascending: false }),
          supabase
            .from("bookings")
            .select("*")
            .eq("customer_id", authCtx.userId)
            .eq("status", "completed")
            .order("event_date", { ascending: false })
            .limit(20),
        ]);

        reviews = (
          (revRes.data as Record<string, unknown>[] | null) ?? []
        ).map((r) => {
          const v = r.vendors as Record<string, unknown> | null;
          return {
            id: String(r.id),
            booking_id: String(r.booking_id),
            vendor_id: String(r.vendor_id),
            rating: Number(r.rating ?? 0),
            comment_en: (r.comment_en as string | null) ?? null,
            comment_ta: (r.comment_ta as string | null) ?? null,
            vendor_reply: (r.vendor_reply as string | null) ?? null,
            created_at: String(r.created_at ?? ""),
            vendorSlug: (v?.slug as string | null) ?? null,
            vendorNameEn: String(v?.business_name_en ?? "Verified Vendor"),
            vendorNameTa: (v?.business_name_ta as string | null) ?? null,
            district: (v?.district as string | null) ?? null,
          };
        });

        const reviewedBookingIds = new Set(reviews.map((r) => r.booking_id));
        pendingReviewBookings = ((completedRes.data as BookingRecord[]) ?? []).filter(
          (b) => !reviewedBookingIds.has(b.id)
        );
      }
    } catch {
      reviews = [];
      pendingReviewBookings = [];
    }
  }

  return (
    <ReviewsClient
      reviews={reviews}
      pendingBookings={pendingReviewBookings}
      isAuthenticated={Boolean(authCtx)}
      supabaseReady={supabaseReady}
    />
  );
}
