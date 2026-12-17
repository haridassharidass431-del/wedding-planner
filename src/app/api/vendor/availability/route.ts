import { NextResponse } from "next/server";
import { getServerAuthContext } from "@/lib/auth/guards";
import { isSupabaseConfigured } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { vendorAvailabilitySchema } from "@/lib/validation/marketplace";

export async function GET(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ availability: [] });
  }

  const { searchParams } = new URL(request.url);
  const vendorIdParam = searchParams.get("vendorId");
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ availability: [] });
  }

  let targetVendorId = vendorIdParam;
  if (!targetVendorId) {
    const ctx = await getServerAuthContext();
    if (!ctx) {
      return NextResponse.json({ availability: [] });
    }
    const { data: ownVendor } = await supabase
      .from("vendors")
      .select("id")
      .eq("owner_id", ctx.userId)
      .single();
    targetVendorId = ownVendor?.id ?? null;
  }

  if (!targetVendorId) {
    return NextResponse.json({ availability: [] });
  }

  const { data, error } = await supabase
    .from("vendor_availability")
    .select("*")
    .eq("vendor_id", targetVendorId)
    .order("available_date", { ascending: true })
    .limit(90);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ availability: data ?? [] });
}

export async function POST(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Supabase is not configured." }, { status: 503 });
  }

  const ctx = await getServerAuthContext();
  if (!ctx) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = vendorAvailabilitySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid date entry." },
        { status: 400 }
      );
    }

    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      return NextResponse.json({ error: "Database unavailable." }, { status: 503 });
    }

    const { data: vendor } = await supabase
      .from("vendors")
      .select("id")
      .eq("owner_id", ctx.userId)
      .single();

    if (!vendor) {
      return NextResponse.json({ error: "Vendor profile not found." }, { status: 404 });
    }

    // Prevent overwriting or opening a date that already has an active accepted booking
    const { data: conflictingBookings } = await supabase
      .from("bookings")
      .select("id, booking_reference")
      .eq("vendor_id", vendor.id)
      .eq("event_date", parsed.data.availableDate)
      .eq("status", "accepted")
      .limit(1);

    if (conflictingBookings && conflictingBookings.length > 0) {
      return NextResponse.json(
        {
          error: `Date ${parsed.data.availableDate} already has a confirmed booking (${conflictingBookings[0].booking_reference}). Cancel or complete that booking before changing date status.`,
        },
        { status: 409 }
      );
    }

    const { data, error } = await supabase
      .from("vendor_availability")
      .upsert(
        {
          vendor_id: vendor.id,
          available_date: parsed.data.availableDate,
          status: parsed.data.status,
          note: parsed.data.note ?? null,
        },
        { onConflict: "vendor_id,available_date" }
      )
      .select("*")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ ok: true, slot: data });
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }
}
