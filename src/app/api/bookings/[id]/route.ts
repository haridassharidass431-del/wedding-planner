import { NextResponse } from "next/server";
import { getServerAuthContext, hasStaffPermission } from "@/lib/auth/guards";
import { isSupabaseConfigured } from "@/lib/env";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { updateBookingStatusSchema } from "@/lib/validation/booking";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Supabase is not configured." },
      { status: 503 }
    );
  }

  const ctx = await getServerAuthContext();
  if (!ctx) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const { id } = await context.params;
  if (!id) {
    return NextResponse.json({ error: "Booking ID required." }, { status: 400 });
  }

  try {
    const body = await request.json();
    const parsed = updateBookingStatusSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid status update." },
        { status: 400 }
      );
    }

    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      return NextResponse.json({ error: "Database unavailable." }, { status: 503 });
    }

    const { data: existing, error: fetchErr } = await supabase
      .from("bookings")
      .select("id, customer_id, vendor_id, event_date, status, booking_reference")
      .eq("id", id)
      .single();

    if (fetchErr || !existing) {
      return NextResponse.json({ error: "Booking not found." }, { status: 404 });
    }

    const { data: vendor } = await supabase
      .from("vendors")
      .select("owner_id, business_name_en")
      .eq("id", existing.vendor_id)
      .single();

    const isCustomer = existing.customer_id === ctx.userId;
    const isVendorOwner = vendor?.owner_id === ctx.userId;
    const isAdminManager = hasStaffPermission(ctx, "can_manage_bookings");
    const requestedStatus = parsed.data.status;

    if (isCustomer && !isVendorOwner && !isAdminManager) {
      if (requestedStatus !== "cancelled") {
        return NextResponse.json(
          { error: "Customers can only cancel their own bookings." },
          { status: 403 }
        );
      }
    } else if (!isVendorOwner && !isAdminManager) {
      return NextResponse.json({ error: "Forbidden." }, { status: 403 });
    }

    // Prevent double-booking conflicts when accepting a booking
    if (requestedStatus === "accepted" && existing.status !== "accepted") {
      const [{ data: blockedSlot }, { data: conflictingBooking }] =
        await Promise.all([
          supabase
            .from("vendor_availability")
            .select("id, status")
            .eq("vendor_id", existing.vendor_id)
            .eq("available_date", existing.event_date)
            .in("status", ["booked", "blocked"])
            .limit(1),
          supabase
            .from("bookings")
            .select("id, booking_reference")
            .eq("vendor_id", existing.vendor_id)
            .eq("event_date", existing.event_date)
            .eq("status", "accepted")
            .neq("id", id)
            .limit(1),
        ]);

      if (
        (blockedSlot && blockedSlot.length > 0) ||
        (conflictingBooking && conflictingBooking.length > 0)
      ) {
        return NextResponse.json(
          {
            code: "BOOKING_DATE_CONFLICT",
            error: `Cannot accept booking: ${existing.event_date} is already booked or blocked on your availability calendar.`,
          },
          { status: 409 }
        );
      }
    }

    const { data: updated, error: updateErr } = await supabase
      .from("bookings")
      .update({
        status: requestedStatus,
        vendor_notes: parsed.data.vendorNotes ?? undefined,
        cancelled_by: requestedStatus === "cancelled" ? ctx.userId : undefined,
        cancellation_reason:
          requestedStatus === "cancelled"
            ? parsed.data.cancellationReason ?? undefined
            : undefined,
      })
      .eq("id", id)
      .select("*")
      .single();

    if (updateErr) {
      return NextResponse.json({ error: updateErr.message }, { status: 400 });
    }

    // Lock availability when accepted; release back to available when cancelled/rejected
    if (requestedStatus === "accepted") {
      await supabase.from("vendor_availability").upsert(
        {
          vendor_id: existing.vendor_id,
          available_date: existing.event_date,
          status: "booked",
          note: `Booked (${existing.booking_reference})`,
        },
        { onConflict: "vendor_id,available_date" }
      );
    } else if (
      (requestedStatus === "cancelled" || requestedStatus === "rejected") &&
      existing.status === "accepted"
    ) {
      await supabase.from("vendor_availability").upsert(
        {
          vendor_id: existing.vendor_id,
          available_date: existing.event_date,
          status: "available",
          note: `Released (${existing.booking_reference} ${requestedStatus})`,
        },
        { onConflict: "vendor_id,available_date" }
      );
    }

    await supabase.from("booking_status_history").insert({
      booking_id: id,
      previous_status: existing.status,
      new_status: requestedStatus,
      changed_by: ctx.userId,
      note:
        parsed.data.vendorNotes ??
        parsed.data.cancellationReason ??
        `Status changed to ${requestedStatus}`,
    });

    await supabase.from("activity_logs").insert({
      actor_id: ctx.userId,
      actor_role: ctx.profile.role,
      action: `booking_${requestedStatus}`,
      entity_type: "booking",
      entity_id: id,
      metadata: { previous_status: existing.status, new_status: requestedStatus },
    });

    const adminSupabase = createSupabaseAdminClient();
    if (adminSupabase) {
      const targetUserId = isVendorOwner
        ? existing.customer_id
        : vendor?.owner_id ?? null;
      if (targetUserId && targetUserId !== ctx.userId) {
        await adminSupabase.from("notifications").insert({
          user_id: targetUserId,
          title_en: `Booking ${existing.booking_reference}: ${requestedStatus.toUpperCase()}`,
          title_ta: `முன்பதிவு ${existing.booking_reference}: ${requestedStatus.toUpperCase()}`,
          body_en:
            parsed.data.vendorNotes ||
            `Status updated to ${requestedStatus} for ${existing.event_date}.`,
          body_ta:
            parsed.data.vendorNotes ||
            `${existing.event_date} நிகழ்வின் நிலை ${requestedStatus} என மாற்றப்பட்டது.`,
          link_url: isVendorOwner
            ? "/customer/bookings"
            : "/vendor?tab=bookings",
        });
      }
    }

    return NextResponse.json({ ok: true, booking: updated });
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }
}
