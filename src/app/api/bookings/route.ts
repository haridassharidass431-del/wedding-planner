import { NextResponse } from "next/server";
import { getServerAuthContext, isDualVerified } from "@/lib/auth/guards";
import { isSupabaseConfigured } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createBookingSchema } from "@/lib/validation/booking";

export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Supabase is not configured yet." },
      { status: 503 }
    );
  }

  const ctx = await getServerAuthContext();
  if (!ctx) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: "Database unavailable." }, { status: 503 });
  }

  const { data, error } = await supabase
    .from("bookings")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(100);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ bookings: data ?? [] });
}

export async function POST(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      {
        error:
          "Supabase is not configured. Configure environment variables to create bookings.",
      },
      { status: 503 }
    );
  }

  const ctx = await getServerAuthContext();
  if (!ctx) {
    return NextResponse.json(
      { error: "Login required before booking." },
      { status: 401 }
    );
  }

  if (!isDualVerified(ctx)) {
    return NextResponse.json(
      {
        code: "DUAL_OTP_VERIFICATION_REQUIRED",
        error:
          "Both Gmail OTP and Mobile OTP verification are mandatory before booking an event service.",
      },
      { status: 403 }
    );
  }

  try {
    const body = await request.json();
    const parsed = createBookingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid booking details." },
        { status: 400 }
      );
    }

    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      return NextResponse.json({ error: "Database unavailable." }, { status: 503 });
    }

    // Execute transactional booking creation in PostgreSQL
    const { data: booking, error: rpcErr } = await supabase.rpc(
      "create_verified_booking",
      {
        p_vendor_id: parsed.data.vendorId,
        p_service_id: parsed.data.serviceId ?? null,
        p_package_id: parsed.data.packageId ?? null,
        p_event_date: parsed.data.eventDate,
        p_event_time_slot: parsed.data.eventTimeSlot ?? null,
        p_event_type: parsed.data.eventType,
        p_district: parsed.data.district,
        p_venue_address: parsed.data.venueAddress ?? null,
        p_guest_count: parsed.data.guestCount ?? null,
        p_customer_notes: parsed.data.customerNotes ?? null,
      }
    );

    if (rpcErr) {
      return NextResponse.json({ error: rpcErr.message }, { status: 400 });
    }

    return NextResponse.json({ ok: true, booking }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }
}
