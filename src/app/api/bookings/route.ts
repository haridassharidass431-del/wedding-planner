import { NextResponse } from "next/server";
import { getServerAuthContext, isDualVerified } from "@/lib/auth/guards";
import { isSupabaseConfigured } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createBookingSchema } from "@/lib/validation/booking";

function generateBookingReference(): string {
  const randomPart = Math.random().toString(36).slice(2, 8).toUpperCase();
  const datePart = new Date().toISOString().slice(2, 10).replace(/-/g, "");
  return `HVT-${datePart}-${randomPart}`;
}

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

    // Server-side verification of approved vendor & authoritative INR pricing
    const { data: vendor, error: vendorErr } = await supabase
      .from("vendors")
      .select("id, approval_status, starting_price_inr")
      .eq("id", parsed.data.vendorId)
      .single();

    if (vendorErr || !vendor || vendor.approval_status !== "approved") {
      return NextResponse.json(
        { error: "Selected vendor is not approved for booking." },
        { status: 404 }
      );
    }

    let authoritativePriceInr = vendor.starting_price_inr;
    if (parsed.data.serviceId) {
      const { data: service, error: serviceErr } = await supabase
        .from("services")
        .select("id, price_inr, is_active, vendor_id")
        .eq("id", parsed.data.serviceId)
        .eq("vendor_id", vendor.id)
        .single();

      if (serviceErr || !service || !service.is_active) {
        return NextResponse.json(
          { error: "Selected service package is unavailable." },
          { status: 404 }
        );
      }
      authoritativePriceInr = service.price_inr;
    }

    const { data: booking, error: insertErr } = await supabase
      .from("bookings")
      .insert({
        booking_reference: generateBookingReference(),
        customer_id: ctx.userId,
        vendor_id: vendor.id,
        service_id: parsed.data.serviceId ?? null,
        event_date: parsed.data.eventDate,
        event_time_slot: parsed.data.eventTimeSlot ?? null,
        event_type: parsed.data.eventType,
        district: parsed.data.district,
        venue_address: parsed.data.venueAddress ?? null,
        guest_count: parsed.data.guestCount ?? null,
        total_amount_inr: authoritativePriceInr,
        customer_notes: parsed.data.customerNotes ?? null,
        status: "pending",
      })
      .select("*")
      .single();

    if (insertErr) {
      return NextResponse.json({ error: insertErr.message }, { status: 400 });
    }

    await supabase.from("activity_logs").insert({
      actor_id: ctx.userId,
      actor_role: ctx.profile.role,
      action: "booking_created",
      entity_type: "booking",
      entity_id: booking.id,
      metadata: {
        booking_reference: booking.booking_reference,
        vendor_id: vendor.id,
        total_amount_inr: authoritativePriceInr,
      },
    });

    return NextResponse.json({ ok: true, booking }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }
}
