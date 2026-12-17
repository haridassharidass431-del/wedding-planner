import { NextResponse } from "next/server";
import { getServerAuthContext, hasStaffPermission } from "@/lib/auth/guards";
import { isSupabaseConfigured } from "@/lib/env";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type { Database } from "@/types/database";
import {
  adminVendorFeatureSchema,
  vendorApprovalActionSchema,
} from "@/lib/validation/admin";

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

    const updatePayload: Database["public"]["Tables"]["vendors"]["Update"] = {
      approval_status: parsed.data.decision,
      approval_notes: parsed.data.notes ?? null,
      approved_by: ctx.userId,
      approved_at: new Date().toISOString(),
    };
    if (parsed.data.isFeatured !== undefined) {
      updatePayload.is_featured = parsed.data.isFeatured;
    }

    const { data: vendor, error: updateErr } = await adminClient
      .from("vendors")
      .update(updatePayload)
      .eq("id", id)
      .select("id, owner_id, business_name_en, approval_status, is_featured")
      .single();

    if (updateErr || !vendor) {
      return NextResponse.json(
        { error: updateErr?.message ?? "Vendor not found." },
        { status: 404 }
      );
    }

    if (parsed.data.decision === "approved") {
      await adminClient
        .from("profiles")
        .update({ role: "vendor" })
        .eq("id", vendor.owner_id)
        .eq("role", "customer");

      const { data: existingSub } = await adminClient
        .from("subscriptions")
        .select("id")
        .eq("vendor_id", vendor.id)
        .limit(1);

      if (!existingSub || existingSub.length === 0) {
        await adminClient.from("subscriptions").insert({
          vendor_id: vendor.id,
          plan_code: "free_starter",
          price_inr: 0,
          status: "active",
        });
      }
    }

    await adminClient.from("notifications").insert({
      user_id: vendor.owner_id,
      title_en: `Vendor Application ${parsed.data.decision.toUpperCase()}`,
      title_ta:
        parsed.data.decision === "approved"
          ? "உங்கள் விற்பனையாளர் கணக்கு அங்கீகரிக்கப்பட்டது"
          : `விற்பனையாளர் விண்ணப்ப நிலை: ${parsed.data.decision}`,
      body_en:
        parsed.data.decision === "approved"
          ? `${vendor.business_name_en} is now live on HAVENTRA. Switch to Vendor Mode from your account menu anytime.`
          : `Your vendor application (${vendor.business_name_en}) status changed to ${parsed.data.decision}.${
              parsed.data.notes ? ` Note: ${parsed.data.notes}` : ""
            }`,
      body_ta:
        parsed.data.decision === "approved"
          ? `${vendor.business_name_en} இப்போது HAVENTRA தளத்தில் நேரலையில் உள்ளது.`
          : `உங்கள் விண்ணப்ப நிலை ${parsed.data.decision} என மாற்றப்பட்டது.`,
      category: "approval",
      link_url: "/vendor",
    });

    await adminClient.from("activity_logs").insert({
      actor_id: ctx.userId,
      actor_role: ctx.profile.role,
      action: `vendor_${parsed.data.decision}`,
      entity_type: "vendor",
      entity_id: vendor.id,
      metadata: {
        decision: parsed.data.decision,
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

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Supabase is not configured." }, { status: 503 });
  }

  const ctx = await getServerAuthContext();
  if (!ctx || !hasStaffPermission(ctx, "can_approve_vendors")) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const adminClient = createSupabaseAdminClient();
  if (!adminClient) {
    return NextResponse.json({ error: "Service role client unavailable." }, { status: 503 });
  }

  const { id } = await context.params;
  try {
    const body = await request.json();
    const parsed = adminVendorFeatureSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid featured toggle." }, { status: 400 });
    }

    const { data: vendor, error } = await adminClient
      .from("vendors")
      .update({ is_featured: parsed.data.isFeatured })
      .eq("id", id)
      .select("id, is_featured")
      .single();

    if (error || !vendor) {
      return NextResponse.json({ error: "Vendor not found." }, { status: 404 });
    }

    await adminClient.from("activity_logs").insert({
      actor_id: ctx.userId,
      actor_role: ctx.profile.role,
      action: parsed.data.isFeatured ? "vendor_featured" : "vendor_unfeatured",
      entity_type: "vendor",
      entity_id: vendor.id,
    });

    return NextResponse.json({ ok: true, vendor });
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }
}
