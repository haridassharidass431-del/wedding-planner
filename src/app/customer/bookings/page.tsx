import { getServerAuthContext } from "@/lib/auth/guards";
import { isSupabaseConfigured } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { BookingsClient } from "@/components/customer/BookingsClient";
import type { BookingRecord } from "@/types/domain";

export default async function CustomerBookingsPage() {
  const supabaseReady = isSupabaseConfigured();
  const authCtx = await getServerAuthContext();
  let bookings: BookingRecord[] = [];

  if (supabaseReady && authCtx) {
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      const { data } = await supabase
        .from("bookings")
        .select("*")
        .eq("customer_id", authCtx.userId)
        .order("created_at", { ascending: false });
      bookings = data ?? [];
    }
  }

  return (
    <BookingsClient
      bookings={bookings}
      isAuthenticated={Boolean(authCtx)}
      supabaseReady={supabaseReady}
    />
  );
}
