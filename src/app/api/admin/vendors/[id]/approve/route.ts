import { NextResponse } from "next/server";
import { getServerAuthContext, hasStaffPermission } from "@/lib/auth/guards";
import { isSupabaseConfigured } from "@/lib/env";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { vendorApprovalActionSchema } from "@/lib/validation/admin";

export async function POST(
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
  if (!ctx || !hasStaffPermission(ctx, "can_approve_vendors")) {
    return NextResponse.json(
      { error: "Forbidden: Vendor approval permission required." },
      { status: 403 }
    );
  }

  const adminClient = createSupabaseAdminClient();
  if (!adminClient) {
    return NextResponse.json(
      {
        error:
          "Server-only SUPABASE_SERVICE_ROLE_KEY is missing in environment variables.",
      },
      { status: 503 }
    );
  }

  const { id } = await context.params;
  if (!id) {
    return NextResponse.json({ error: "Vendor ID required." }, { status: 400 });
  }

  try {
    const body = await request.json();
    const parsed = vendorApprovalActionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid decision payload." },
        { status: 400 }
      );
    }

    const { data: vendor, error: updateErr } = await adminClient
      .from("vendors")
      .update({
        approval_status: parsed.data.decision,
        approval_notes: parsed.data.notes ?? null,
        approved_by: ctx.userId,
        approved_at: new Date().toISOString(),
        is_featured: parsed.data.isFeatured ?? false,
      })
      .eq("id", id)
      .select("id, owner_id, business_name_en, approval_status")
      .single();

    if (updateErr || !vendor) {
      return NextResponse.json(
        { error: updateErr?.message ?? "Vendor not found." },
        { status: 404 }
      );
    }

    // Elevate owner profile role to 'vendor' on approval (never done on client)
    if (parsed.data.decision === "approved") {
      await adminClient
        .from("profiles")
        .update({ role: "vendor" })
        .eq("id", vendor.owner_id)
        .eq("role", "customer");
    }

    await adminClient.from("activity_logs").insert({
      actor_id: ctx.userId,
      actor_role: ctx.profile.role,
      action: `vendor_${parsed.data.decision}`,
      entity_type: "vendor",
      entity_id: vendor.id,
      metadata: {
        business_name: vendor.business_name_en,
        notes: parsed.data.notes ?? null,
      },
    });

    return NextResponse.json({ ok: true, vendor });
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }
}
