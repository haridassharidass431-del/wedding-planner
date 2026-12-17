import { NextResponse } from "next/server";
import { getServerAuthContext } from "@/lib/auth/guards";
import { isSupabaseConfigured } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  vendorServiceSchema,
  vendorServiceUpdateSchema,
} from "@/lib/validation/marketplace";

export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ services: [] });
  }

  const ctx = await getServerAuthContext();
  if (!ctx) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ services: [] });
  }

  const { data: vendor } = await supabase
    .from("vendors")
    .select("id")
    .eq("owner_id", ctx.userId)
    .single();

  if (!vendor) {
    return NextResponse.json({ services: [] });
  }

  const { data, error } = await supabase
    .from("services")
    .select("*")
    .eq("vendor_id", vendor.id)
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ services: data ?? [] });
}

export async function POST(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Supabase is not configured." }, { status: 503 });
  }

  const ctx = await getServerAuthContext();
  if (!ctx) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = vendorServiceSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid service data." },
        { status: 400 }
      );
    }

    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      return NextResponse.json({ error: "Database unavailable." }, { status: 503 });
    }

    const { data: vendor } = await supabase
      .from("vendors")
      .select("id")
      .eq("owner_id", ctx.userId)
      .single();

    if (!vendor) {
      return NextResponse.json(
        { error: "Vendor profile not found for your account." },
        { status: 404 }
      );
    }

    const { data, error } = await supabase
      .from("services")
      .insert({
        vendor_id: vendor.id,
        title_en: parsed.data.titleEn,
        title_ta: parsed.data.titleTa ?? null,
        description_en: parsed.data.descriptionEn ?? null,
        description_ta: parsed.data.descriptionTa ?? null,
        price_inr: parsed.data.priceInr,
        price_unit: parsed.data.priceUnit,
        capacity_min: parsed.data.capacityMin ?? null,
        capacity_max: parsed.data.capacityMax ?? null,
      })
      .select("*")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ ok: true, service: data }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }
}

export async function PATCH(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Supabase is not configured." }, { status: 503 });
  }

  const ctx = await getServerAuthContext();
  if (!ctx) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = vendorServiceUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid price update." },
        { status: 400 }
      );
    }

    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      return NextResponse.json({ error: "Database unavailable." }, { status: 503 });
    }

    const { data: vendor } = await supabase
      .from("vendors")
      .select("id")
      .eq("owner_id", ctx.userId)
      .single();

    if (!vendor) {
      return NextResponse.json(
        { error: "Vendor profile not found for your account." },
        { status: 404 }
      );
    }

    const { data, error } = await supabase
      .from("services")
      .update({
        price_inr: parsed.data.priceInr ?? undefined,
        title_en: parsed.data.titleEn ?? undefined,
        title_ta: parsed.data.titleTa ?? undefined,
        description_en: parsed.data.descriptionEn ?? undefined,
        description_ta: parsed.data.descriptionTa ?? undefined,
        price_unit: parsed.data.priceUnit ?? undefined,
        is_active: parsed.data.isActive ?? undefined,
      })
      .eq("id", parsed.data.serviceId)
      .eq("vendor_id", vendor.id)
      .select("*")
      .single();

    if (error || !data) {
      return NextResponse.json(
        { error: error?.message ?? "Service not found or forbidden." },
        { status: 404 }
      );
    }

    return NextResponse.json({ ok: true, service: data });
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }
}

export async function DELETE(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Supabase is not configured." }, { status: 503 });
  }

  const ctx = await getServerAuthContext();
  if (!ctx) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const serviceId = searchParams.get("id");
  if (!serviceId) {
    return NextResponse.json({ error: "Service ID required." }, { status: 400 });
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: "Database unavailable." }, { status: 503 });
  }

  const { data: deleted, error } = await supabase
    .from("services")
    .delete()
    .eq("id", serviceId)
    .select("id");

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  if (!deleted || deleted.length === 0) {
    return NextResponse.json(
      { error: "Service not found or forbidden." },
      { status: 404 }
    );
  }

  return NextResponse.json({ ok: true });
}
