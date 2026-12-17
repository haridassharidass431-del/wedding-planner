import { NextResponse } from "next/server";
import { getServerAuthContext } from "@/lib/auth/guards";
import { isSupabaseConfigured } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  vendorPackageSchema,
  vendorPackageUpdateSchema,
} from "@/lib/validation/marketplace";

async function getOwnVendorId(
  supabase: NonNullable<Awaited<ReturnType<typeof createSupabaseServerClient>>>,
  userId: string
): Promise<string | null> {
  const { data } = await supabase
    .from("vendors")
    .select("id")
    .eq("owner_id", userId)
    .single();
  return data?.id ?? null;
}

export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ packages: [] });
  }

  const ctx = await getServerAuthContext();
  if (!ctx) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ packages: [] });
  }

  const vendorId = await getOwnVendorId(supabase, ctx.userId);
  if (!vendorId) {
    return NextResponse.json({ packages: [] });
  }

  const { data, error } = await supabase
    .from("service_packages")
    .select("*")
    .eq("vendor_id", vendorId)
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ packages: data ?? [] });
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
    const parsed = vendorPackageSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid package data." },
        { status: 400 }
      );
    }

    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      return NextResponse.json({ error: "Database unavailable." }, { status: 503 });
    }

    const vendorId = await getOwnVendorId(supabase, ctx.userId);
    if (!vendorId) {
      return NextResponse.json({ error: "Vendor profile not found." }, { status: 404 });
    }

    const { data, error } = await supabase
      .from("service_packages")
      .insert({
        vendor_id: vendorId,
        service_id: parsed.data.serviceId ?? null,
        package_name_en: parsed.data.packageNameEn,
        package_name_ta: parsed.data.packageNameTa ?? null,
        price_inr: parsed.data.priceInr,
        inclusions: parsed.data.inclusions,
        is_active: parsed.data.isActive,
      })
      .select("*")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ ok: true, pkg: data }, { status: 201 });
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
    const parsed = vendorPackageUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid package update." },
        { status: 400 }
      );
    }

    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      return NextResponse.json({ error: "Database unavailable." }, { status: 503 });
    }

    const vendorId = await getOwnVendorId(supabase, ctx.userId);
    if (!vendorId) {
      return NextResponse.json({ error: "Vendor profile not found." }, { status: 404 });
    }

    const { data, error } = await supabase
      .from("service_packages")
      .update({
        package_name_en: parsed.data.packageNameEn ?? undefined,
        package_name_ta: parsed.data.packageNameTa ?? undefined,
        price_inr: parsed.data.priceInr ?? undefined,
        inclusions: parsed.data.inclusions ?? undefined,
        is_active: parsed.data.isActive ?? undefined,
      })
      .eq("id", parsed.data.packageId)
      .eq("vendor_id", vendorId)
      .select("*")
      .single();

    if (error || !data) {
      return NextResponse.json(
        { error: error?.message ?? "Package not found or forbidden." },
        { status: 404 }
      );
    }

    return NextResponse.json({ ok: true, pkg: data });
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
  const packageId = searchParams.get("id");
  if (!packageId) {
    return NextResponse.json({ error: "Package ID required." }, { status: 400 });
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: "Database unavailable." }, { status: 503 });
  }

  const vendorId = await getOwnVendorId(supabase, ctx.userId);
  if (!vendorId) {
    return NextResponse.json({ error: "Vendor profile not found." }, { status: 404 });
  }

  const { data: deleted, error } = await supabase
    .from("service_packages")
    .delete()
    .eq("id", packageId)
    .eq("vendor_id", vendorId)
    .select("id");

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  if (!deleted || deleted.length === 0) {
    return NextResponse.json(
      { error: "Package not found or forbidden." },
      { status: 404 }
    );
  }

  return NextResponse.json({ ok: true });
}
