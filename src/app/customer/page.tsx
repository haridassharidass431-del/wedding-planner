import { getAccountSessionSummary } from "@/lib/auth/guards";
import { isSupabaseConfigured } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { CustomerHubClient } from "@/components/customer/CustomerHubClient";
import type { BookingRecord } from "@/types/domain";

export default async function CustomerPortalPage() {
  const session = await getAccountSessionSummary();
  let recentBookings: BookingRecord[] = [];
  let favoritesCount = 0;
  let unreadNotifications = 0;

  if (isSupabaseConfigured() && session.isAuthenticated && session.userId) {
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      const [{ data: bookings }, { count: favCount }, { count: notifCount }] =
        await Promise.all([
          supabase
            .from("bookings")
            .select("*")
            .eq("customer_id", session.userId)
            .order("created_at", { ascending: false })
            .limit(5),
          supabase
            .from("favorites")
            .select("id", { count: "exact", head: true })
            .eq("customer_id", session.userId),
          supabase
            .from("notifications")
            .select("id", { count: "exact", head: true })
            .eq("user_id", session.userId)
            .eq("is_read", false),
        ]);

      recentBookings = bookings ?? [];
      favoritesCount = favCount ?? 0;
      unreadNotifications = notifCount ?? 0;
    }
  }

  return (
    <CustomerHubClient
      session={session}
      recentBookings={recentBookings}
      favoritesCount={favoritesCount}
      unreadNotifications={unreadNotifications}
    />
  );
}
