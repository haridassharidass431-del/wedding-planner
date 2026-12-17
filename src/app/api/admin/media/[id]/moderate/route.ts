import { NextResponse } from "next/server";
import { getServerAuthContext, hasStaffPermission } from "@/lib/auth/guards";
import { isSupabaseConfigured } from "@/lib/env";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { adminMediaModerationSchema } from "@/lib/validation/marketplace";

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
      { error: "Forbidden: Vendor & media review permission required." },
      { status: 403 }
    );
  }

  const adminClient = createSupabaseAdminClient();
  if (!adminClient) {
    return NextResponse.json(
      { error: "Service role client unavailable." },
      { status: 503 }
    );
  }

  const { id } = await context.params;
  if (!id) {
    return NextResponse.json({ error: "Media ID required." }, { status: 400 });
  }

  try {
    const body = await request.json();
    const parsed = adminMediaModerationSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid decision." },
        { status: 400 }
      );
    }

    const { data: media, error } = await adminClient
      .from("vendor_media")
      .update({
        moderation_status: parsed.data.decision,
        reviewed_by: ctx.userId,
        reviewed_at: new Date().toISOString(),
        rejection_reason:
          parsed.data.decision === "rejected"
            ? parsed.data.rejectionReason ?? "Does not meet photo guidelines"
            : null,
      })
      .eq("id", id)
      .select("id, vendor_id, public_url, is_cover, moderation_status")
      .single();

    if (error || !media) {
      return NextResponse.json(
        { error: error?.message ?? "Media record not found." },
        { status: 404 }
      );
    }

    if (
      parsed.data.decision === "approved" &&
      media.is_cover &&
      media.public_url
    ) {
      await adminClient
        .from("vendors")
        .update({ cover_image_url: media.public_url })
        .eq("id", media.vendor_id);
    }

    await adminClient.from("activity_logs").insert({
      actor_id: ctx.userId,
      actor_role: ctx.profile.role,
      action: `vendor_media_${parsed.data.decision}`,
      entity_type: "vendor_media",
      entity_id: media.id,
      metadata: { vendor_id: media.vendor_id },
    });

    return NextResponse.json({ ok: true, media });
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }
}
