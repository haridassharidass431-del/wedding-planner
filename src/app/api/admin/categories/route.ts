import { NextResponse } from "next/server";
import { getServerAuthContext, hasRole } from "@/lib/auth/guards";
import { isSupabaseConfigured } from "@/lib/env";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { adminCategoryToggleSchema } from "@/lib/validation/admin";
import { adminCategorySchema } from "@/lib/validation/marketplace";

export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ eventCategories: [], serviceCategories: [] });
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ eventCategories: [], serviceCategories: [] });
  }

  const [{ data: events }, { data: services }] = await Promise.all([
    supabase.from("event_categories").select("*").order("display_order"),
    supabase.from("service_categories").select("*").order("display_order"),
  ]);

  return NextResponse.json({
    eventCategories: events ?? [],
    serviceCategories: services ?? [],
  });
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
    const parsed = adminCategorySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid category." },
        { status: 400 }
      );
    }

    const table =
      parsed.data.kind === "event" ? "event_categories" : "service_categories";

    const { data, error } = await adminClient
      .from(table)
      .insert({
        slug: parsed.data.slug,
        name_en: parsed.data.nameEn,
        name_ta: parsed.data.nameTa,
      })
      .select("*")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    await adminClient.from("activity_logs").insert({
      actor_id: ctx?.userId ?? null,
      actor_role: ctx?.profile.role ?? "admin",
      action: "category_created",
      entity_type: table,
      entity_id: data.id,
      metadata: { slug: parsed.data.slug },
    });

    return NextResponse.json({ ok: true, category: data }, { status: 201 });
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
    const parsed = adminCategoryToggleSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid category update." }, { status: 400 });
    }

    const table =
      parsed.data.kind === "event" ? "event_categories" : "service_categories";

    const { data, error } = await adminClient
      .from(table)
      .update({ is_active: parsed.data.isActive })
      .eq("id", parsed.data.id)
      .select("*")
      .single();

    if (error || !data) {
      return NextResponse.json({ error: "Category not found." }, { status: 404 });
    }

    await adminClient.from("activity_logs").insert({
      actor_id: ctx?.userId ?? null,
      actor_role: ctx?.profile.role ?? "admin",
      action: parsed.data.isActive ? "category_activated" : "category_deactivated",
      entity_type: table,
      entity_id: data.id,
    });

    return NextResponse.json({ ok: true, category: data });
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }
}
