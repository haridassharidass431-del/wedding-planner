import { NextResponse } from "next/server";
import { getServerAuthContext, hasRole } from "@/lib/auth/guards";
import { isSupabaseConfigured } from "@/lib/env";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { adminAnnouncementSchema } from "@/lib/validation/admin";

export async function POST(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Supabase is not configured." }, { status: 503 });
  }

  const ctx = await getServerAuthContext();
  if (!hasRole(ctx, ["admin"])) {
    return NextResponse.json({ error: "Admin role required." }, { status: 403 });
  }

  const adminClient = createSupabaseAdminClient();
  if (!adminClient) {
    return NextResponse.json({ error: "Service role client unavailable." }, { status: 503 });
  }

  try {
    const body = await request.json();
    const parsed = adminAnnouncementSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid announcement." },
        { status: 400 }
      );
    }

    let profileQuery = adminClient
      .from("profiles")
      .select("id")
      .eq("is_active", true)
      .limit(500);

    if (parsed.data.audience === "vendors") {
      profileQuery = profileQuery.eq("role", "vendor");
    } else if (parsed.data.audience === "customers") {
      profileQuery = profileQuery.eq("role", "customer");
    }

    const { data: users } = await profileQuery;
    const rows = (users ?? []).map((u) => ({
      user_id: u.id,
      title_en: parsed.data.titleEn,
      title_ta: parsed.data.titleTa || null,
      body_en: parsed.data.bodyEn,
      body_ta: parsed.data.bodyTa || null,
      category: "system" as const,
      link_url: parsed.data.audience === "vendors" ? "/vendor" : "/",
    }));

    if (rows.length > 0) {
      await adminClient.from("notifications").insert(rows);
    }

    await adminClient.from("activity_logs").insert({
      actor_id: ctx?.userId ?? null,
      actor_role: "admin",
      action: "announcement_broadcast",
      entity_type: "notifications",
      metadata: {
        audience: parsed.data.audience,
        recipients: rows.length,
        title: parsed.data.titleEn,
      },
    });

    return NextResponse.json({ ok: true, recipients: rows.length }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }
}
