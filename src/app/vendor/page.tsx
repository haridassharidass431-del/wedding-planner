import { Suspense } from "react";
import { getServerAuthContext } from "@/lib/auth/guards";
import { isSupabaseConfigured } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { VendorDashboardClient } from "@/components/vendor/VendorDashboardClient";
import type { VendorBookingHistoryEntry } from "@/components/vendor/VendorBookingsTab";
import type {
  BookingRecord,
  NotificationItem,
  ServicePackageItem,
  VendorMediaItem,
  VendorServiceItem,
  VendorSummary,
  VendorVerificationItem,
} from "@/types/domain";

export const dynamic = "force-dynamic";

export default async function VendorPage() {
  const supabaseReady = isSupabaseConfigured();
  const authCtx = await getServerAuthContext();

  let vendor: VendorSummary | null = null;
  let services: VendorServiceItem[] = [];
  let packages: ServicePackageItem[] = [];
  let mediaItems: VendorMediaItem[] = [];
  let verifications: VendorVerificationItem[] = [];
  let availability: {
    id: string;
    available_date: string;
    status: "available" | "booked" | "blocked";
    note: string | null;
  }[] = [];
  let bookings: BookingRecord[] = [];
  let bookingHistoryMap: Record<string, VendorBookingHistoryEntry[]> = {};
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
  let notifications: NotificationItem[] = [];

  if (supabaseReady && authCtx) {
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      const [{ data: vendorRow }, { data: notifData }] = await Promise.all([
        supabase
          .from("vendors")
          .select("*")
          .eq("owner_id", authCtx.userId)
          .single(),
        supabase
          .from("notifications")
          .select("*")
          .eq("user_id", authCtx.userId)
          .order("created_at", { ascending: false })
          .limit(30),
      ]);

      notifications = (notifData as NotificationItem[] | null) ?? [];

      if (vendorRow) {
        vendor = {
          ...vendorRow,
          facilities: Array.isArray(vendorRow.facilities)
            ? (vendorRow.facilities as string[])
            : [],
          service_districts: Array.isArray(vendorRow.service_districts)
            ? (vendorRow.service_districts as string[])
            : [],
        };

        const [
          { data: srvData },
          { data: pkgData },
          { data: mediaData },
          { data: verifData },
          { data: availData },
          { data: bookData },
          { data: commData },
          { data: revData },
        ] = await Promise.all([
          supabase
            .from("services")
            .select("*")
            .eq("vendor_id", vendorRow.id)
            .order("created_at", { ascending: false }),
          supabase
            .from("service_packages")
            .select("*")
            .eq("vendor_id", vendorRow.id)
            .order("created_at", { ascending: false }),
          supabase
            .from("vendor_media")
            .select("*")
            .eq("vendor_id", vendorRow.id)
            .order("created_at", { ascending: false }),
          supabase
            .from("vendor_verifications")
            .select("*")
            .eq("vendor_id", vendorRow.id)
            .order("created_at", { ascending: false }),
          supabase
            .from("vendor_availability")
            .select("id, available_date, status, note")
            .eq("vendor_id", vendorRow.id)
            .order("available_date"),
          supabase
            .from("bookings")
            .select("*")
            .eq("vendor_id", vendorRow.id)
            .order("created_at", { ascending: false }),
          supabase
            .from("commissions")
            .select(
              "id, gross_amount_inr, commission_rate_pct, commission_amount_inr, vendor_net_inr, settlement_status"
            )
            .eq("vendor_id", vendorRow.id),
          supabase
            .from("reviews")
            .select("id, rating, comment_en, vendor_reply, created_at")
            .eq("vendor_id", vendorRow.id)
            .order("created_at", { ascending: false }),
        ]);

        services = srvData ?? [];
        packages = (pkgData ?? []).map((p) => ({
          ...p,
          inclusions: Array.isArray(p.inclusions) ? (p.inclusions as string[]) : [],
        }));
        mediaItems = mediaData ?? [];
        verifications = (verifData as VendorVerificationItem[] | null) ?? [];
        availability = availData ?? [];
        bookings = bookData ?? [];
        commissions = commData ?? [];
        reviews = revData ?? [];

        if (bookings.length > 0) {
          const bookingIds = bookings.map((b) => b.id);
          const { data: histRows } = await supabase
            .from("booking_status_history")
            .select("id, booking_id, previous_status, new_status, note, created_at")
            .in("booking_id", bookingIds)
            .order("created_at", { ascending: true });

          const grouped: Record<string, VendorBookingHistoryEntry[]> = {};
          ((histRows as VendorBookingHistoryEntry[] | null) ?? []).forEach(
            (row) => {
              if (!grouped[row.booking_id]) grouped[row.booking_id] = [];
              grouped[row.booking_id].push(row);
            }
          );
          bookingHistoryMap = grouped;
        }
      }
    }
  }

  return (
    <Suspense fallback={null}>
      <VendorDashboardClient
        supabaseReady={supabaseReady}
        isAuthenticated={Boolean(authCtx)}
        ownerFullName={authCtx?.profile.full_name ?? ""}
        initialVendor={vendor}
        initialServices={services}
        initialPackages={packages}
        initialMedia={mediaItems}
        initialVerifications={verifications}
        initialAvailability={availability}
        initialBookings={bookings}
        bookingHistoryMap={bookingHistoryMap}
        initialCommissions={commissions}
        initialReviews={reviews}
        initialNotifications={notifications}
      />
    </Suspense>
  );
}
