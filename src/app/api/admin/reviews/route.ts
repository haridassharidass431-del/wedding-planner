import { NextResponse } from "next/server";
import { getServerAuthContext, hasRole } from "@/lib/auth/guards";
import { isSupabaseConfigured } from "@/lib/env";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { adminReviewModerateSchema } from "@/lib/validation/admin";

export async function PATCH(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Supabase is not configured." }, { status: 503 });
  }

  const ctx = await getServerAuthContext();
  if (!hasRole(ctx, ["admin", "staff"])) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const adminClient = createSupabaseAdminClient();
  if (!adminClient) {
    return NextResponse.json({ error: "Service role client unavailable." }, { status: 503 });
  }

  try {
    const body = await request.json();
    const parsed = adminReviewModerateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid review moderation payload." }, { status: 400 });
    }

    const { data, error } = await adminClient
      .from("reviews")
      .update({ is_published: parsed.data.isPublished })
      .eq("id", parsed.data.reviewId)
      .select("id, vendor_id, is_published")
      .single();

    if (error || !data) {
      return NextResponse.json({ error: "Review not found." }, { status: 404 });
    }

    await adminClient.from("activity_logs").insert({
      actor_id: ctx?.userId ?? null,
      actor_role: ctx?.profile.role ?? "admin",
      action: parsed.data.isPublished ? "review_published" : "review_hidden",
      entity_type: "reviews",
      entity_id: data.id,
      metadata: { reason: parsed.data.reason ?? null },
    });

    return NextResponse.json({ ok: true, review: data });
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }
}
