import { NextResponse } from "next/server";
import { getServerAuthContext, hasRole } from "@/lib/auth/guards";
import { isSupabaseConfigured } from "@/lib/env";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { adminSettingsUpdateSchema } from "@/lib/validation/marketplace";

export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({
      settings: {
        default_commission_rate_pct: 5,
        launch_district: "thiruvarur",
      },
    });
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ settings: {} });
  }

  const { data } = await supabase.from("platform_settings").select("key, value");
  const settings: Record<string, unknown> = {};
  for (const row of data ?? []) {
    settings[row.key] = row.value;
  }

  return NextResponse.json({ settings });
}

export async function PATCH(request: Request) {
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
    const parsed = adminSettingsUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid settings." },
        { status: 400 }
      );
    }

    await adminClient.from("platform_settings").upsert([
      {
        key: "default_commission_rate_pct",
        value: parsed.data.defaultCommissionRatePct,
        updated_by: ctx?.userId ?? null,
      },
      {
        key: "launch_district",
        value: parsed.data.launchDistrict,
        updated_by: ctx?.userId ?? null,
      },
    ]);

    await adminClient.from("activity_logs").insert({
      actor_id: ctx?.userId ?? null,
      actor_role: "admin",
      action: "platform_settings_updated",
      entity_type: "platform_settings",
      metadata: parsed.data,
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }
}
