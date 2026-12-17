import { getServerAuthContext } from "@/lib/auth/guards";
import { isSupabaseConfigured } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  BookingsClient,
  type BookingStatusHistoryEntry,
} from "@/components/customer/BookingsClient";
import type { BookingRecord } from "@/types/domain";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 10;

export default async function CustomerBookingsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const params = await searchParams;
  const currentPage = Math.max(
    1,
    Number.parseInt(params.page ?? "1", 10) || 1
  );
  const supabaseReady = isSupabaseConfigured();
  const authCtx = await getServerAuthContext();
  let bookings: BookingRecord[] = [];
  let totalCount = 0;
  let historyMap: Record<string, BookingStatusHistoryEntry[]> = {};

  if (supabaseReady && authCtx) {
    try {
      const supabase = await createSupabaseServerClient();
      if (supabase) {
        const from = (currentPage - 1) * PAGE_SIZE;
        const to = from + PAGE_SIZE - 1;

        const { data, count } = await supabase
          .from("bookings")
          .select("*", { count: "exact" })
          .eq("customer_id", authCtx.userId)
          .order("created_at", { ascending: false })
          .range(from, to);

        bookings = data ?? [];
        totalCount = count ?? bookings.length;

        if (bookings.length > 0) {
          const bookingIds = bookings.map((b) => b.id);
          const { data: histRows } = await supabase
            .from("booking_status_history")
            .select("id, booking_id, previous_status, new_status, note, created_at")
            .in("booking_id", bookingIds)
            .order("created_at", { ascending: true });

          const grouped: Record<string, BookingStatusHistoryEntry[]> = {};
          ((histRows as BookingStatusHistoryEntry[] | null) ?? []).forEach(
            (row) => {
              if (!grouped[row.booking_id]) grouped[row.booking_id] = [];
              grouped[row.booking_id].push(row);
            }
          );
          historyMap = grouped;
        }
      }
    } catch {
      bookings = [];
      totalCount = 0;
      historyMap = {};
    }
  }

  return (
    <BookingsClient
      bookings={bookings}
      historyMap={historyMap}
      currentPage={currentPage}
      pageSize={PAGE_SIZE}
      totalCount={totalCount}
      isAuthenticated={Boolean(authCtx)}
      supabaseReady={supabaseReady}
    />
  );
}
