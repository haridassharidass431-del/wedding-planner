import { NextResponse } from "next/server";
import { getServerAuthContext, hasRole } from "@/lib/auth/guards";
import { isSupabaseConfigured } from "@/lib/env";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  adminLocationCreateSchema,
  adminLocationToggleSchema,
} from "@/lib/validation/admin";

export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ locations: [] });
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ locations: [] });
  }

  const { data, error } = await supabase
    .from("locations")
    .select("*")
    .order("district_en")
    .order("town_en")
    .limit(200);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ locations: data ?? [] });
}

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
    const parsed = adminLocationCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid location data." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const { data, error } = await adminClient
      .from("locations")
      .insert({
        country: d.country,
        state: d.state,
        district_slug: d.districtSlug,
        district_en: d.districtEn,
        district_ta: d.districtTa,
        town_en: d.townEn,
        town_ta: d.townTa,
        locality_en: d.localityEn || null,
        locality_ta: d.localityTa || null,
        pin_code: d.pinCode || null,
        is_active: true,
      })
      .select("*")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    await adminClient.from("activity_logs").insert({
      actor_id: ctx?.userId ?? null,
      actor_role: ctx?.profile.role ?? "admin",
      action: "location_added",
      entity_type: "locations",
      entity_id: data.id,
      metadata: { district: d.districtSlug, town: d.townEn, pinCode: d.pinCode ?? null },
    });

    return NextResponse.json({ ok: true, location: data }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }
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
    const parsed = adminLocationToggleSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid location toggle." }, { status: 400 });
    }

    const { data, error } = await adminClient
      .from("locations")
      .update({ is_active: parsed.data.isActive })
      .eq("id", parsed.data.id)
      .select("*")
      .single();

    if (error || !data) {
      return NextResponse.json({ error: "Location not found." }, { status: 404 });
    }

    await adminClient.from("activity_logs").insert({
      actor_id: ctx?.userId ?? null,
      actor_role: ctx?.profile.role ?? "admin",
      action: parsed.data.isActive ? "location_enabled" : "location_disabled",
      entity_type: "locations",
      entity_id: data.id,
    });

    return NextResponse.json({ ok: true, location: data });
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }
}
