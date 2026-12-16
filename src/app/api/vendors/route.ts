import { NextResponse } from "next/server";
import { getServerAuthContext } from "@/lib/auth/guards";
import { isSupabaseConfigured } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { vendorRegistrationSchema } from "@/lib/validation/vendor";

function slugifyBusinessName(name: string): string {
  const base = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
  const suffix = Math.random().toString(36).slice(2, 7);
  return `${base || "vendor"}-${suffix}`;
}

export async function GET(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({
      source: "not_configured",
      vendors: [],
      message: "Supabase is not configured yet.",
    });
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ vendors: [] });
  }

  const { searchParams } = new URL(request.url);
  const district = searchParams.get("district");
  const category = searchParams.get("category");
  const q = searchParams.get("q")?.trim();

  let query = supabase
    .from("vendors")
    .select(
      "id, slug, business_name_en, business_name_ta, category, district, city_area, description_en, description_ta, starting_price_inr, approval_status, is_featured, cover_image_url"
    )
    .eq("approval_status", "approved")
    .order("is_featured", { ascending: false })
    .order("created_at", { ascending: false });

  if (district) {
    query = query.eq("district", district);
  }
  if (category) {
    query = query.eq("category", category);
  }
  if (q) {
    query = query.or(
      `business_name_en.ilike.%${q}%,business_name_ta.ilike.%${q}%,city_area.ilike.%${q}%`
    );
  }

  const { data, error } = await query.limit(50);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ source: "supabase", vendors: data ?? [] });
}

export async function POST(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      {
        error:
          "Supabase is not configured. Connect your Supabase project before submitting vendor applications.",
      },
      { status: 503 }
    );
  }

  const ctx = await getServerAuthContext();
  if (!ctx) {
    return NextResponse.json(
      { error: "Authentication required to register as a vendor." },
      { status: 401 }
    );
  }

  if (!ctx.profile.email_verified || !ctx.profile.mobile_verified) {
    return NextResponse.json(
      {
        code: "VERIFICATION_REQUIRED",
        error:
          "Both verified Gmail and verified Mobile number are required before submitting a HAVENTRA vendor application.",
      },
      { status: 403 }
    );
  }

  try {
    const body = await request.json();
    const parsed = vendorRegistrationSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Validation failed." },
        { status: 400 }
      );
    }

    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      return NextResponse.json({ error: "Database unavailable." }, { status: 503 });
    }

    const slug = slugifyBusinessName(parsed.data.businessNameEn);

    const { data, error } = await supabase
      .from("vendors")
      .insert({
        owner_id: ctx.userId,
        slug,
        business_name_en: parsed.data.businessNameEn,
        business_name_ta: parsed.data.businessNameTa ?? null,
        category: parsed.data.category,
        district: parsed.data.district,
        city_area: parsed.data.cityArea ?? null,
        address: parsed.data.address,
        description_en: parsed.data.descriptionEn,
        description_ta: parsed.data.descriptionTa ?? null,
        contact_email: parsed.data.contactEmail,
        contact_email_verified: true,
        contact_mobile: parsed.data.contactMobile,
        contact_mobile_verified: true,
        gst_or_reg_number: parsed.data.gstOrRegNumber ?? null,
        starting_price_inr: parsed.data.startingPriceInr,
        approval_status: "pending",
      })
      .select("id, slug, approval_status")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    await supabase.from("activity_logs").insert({
      actor_id: ctx.userId,
      actor_role: ctx.profile.role,
      action: "vendor_application_submitted",
      entity_type: "vendor",
      entity_id: data.id,
      metadata: { district: parsed.data.district, category: parsed.data.category },
    });

    return NextResponse.json(
      {
        ok: true,
        vendor: data,
        message:
          "Vendor application submitted. Manual HAVENTRA Admin approval is required before public listing.",
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }
}
