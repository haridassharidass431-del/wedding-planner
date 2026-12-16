import { NextResponse } from "next/server";
import { getServerAuthContext, hasStaffPermission } from "@/lib/auth/guards";
import { isSupabaseConfigured } from "@/lib/env";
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
      .select("owner_id")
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

    // Lock availability date when vendor accepts; release if cancelled/rejected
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

    return NextResponse.json({ ok: true, booking: updated });
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }
}
