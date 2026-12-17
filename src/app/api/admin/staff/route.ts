import { NextResponse } from "next/server";
import { getServerAuthContext, hasStaffPermission } from "@/lib/auth/guards";
import { isSupabaseConfigured } from "@/lib/env";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { adminStaffPermissionSchema } from "@/lib/validation/marketplace";

export async function POST(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Supabase is not configured." }, { status: 503 });
  }

  const ctx = await getServerAuthContext();
  if (!hasStaffPermission(ctx, "can_manage_staff")) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const adminClient = createSupabaseAdminClient();
  if (!adminClient) {
    return NextResponse.json({ error: "Service role client unavailable." }, { status: 503 });
  }

  try {
    const body = await request.json();
    const parsed = adminStaffPermissionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid permissions payload." },
        { status: 400 }
      );
    }

    await adminClient
      .from("profiles")
      .update({ role: "staff" })
      .eq("id", parsed.data.staffUserId)
      .neq("role", "admin");

    const { data, error } = await adminClient
      .from("staff_permissions")
      .upsert(
        {
          staff_user_id: parsed.data.staffUserId,
          can_approve_vendors: parsed.data.canApproveVendors,
          can_manage_customers: parsed.data.canManageCustomers,
          can_manage_bookings: parsed.data.canManageBookings,
          can_view_activity_logs: parsed.data.canViewActivityLogs,
          can_manage_staff: parsed.data.canManageStaff,
          assigned_by: ctx?.userId ?? null,
        },
        { onConflict: "staff_user_id" }
      )
      .select("*")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    await adminClient.from("activity_logs").insert({
      actor_id: ctx?.userId ?? null,
      actor_role: ctx?.profile.role ?? "admin",
      action: "staff_permissions_updated",
      entity_type: "staff_permissions",
      entity_id: parsed.data.staffUserId,
    });

    return NextResponse.json({ ok: true, permissions: data });
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }
}
