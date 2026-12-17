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
      page: 1,
      limit: 12,
      totalCount: 0,
      totalPages: 0,
      message: "Supabase is not configured yet.",
    });
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({
      vendors: [],
      page: 1,
      limit: 12,
      totalCount: 0,
      totalPages: 0,
    });
  }

  const { searchParams } = new URL(request.url);
  const district = searchParams.get("district")?.trim();
  const town = searchParams.get("town")?.trim();
  const pinCode = searchParams.get("pinCode")?.trim();
  const category = searchParams.get("category")?.trim();
  const q = searchParams.get("q")?.trim();
  const maxPriceRaw = searchParams.get("maxPrice");
  const minRatingRaw = searchParams.get("minRating");
  const page = Math.max(1, Number.parseInt(searchParams.get("page") ?? "1", 10) || 1);
  const limit = Math.min(
    48,
    Math.max(1, Number.parseInt(searchParams.get("limit") ?? "12", 10) || 12)
  );
  const maxPrice =
    maxPriceRaw && Number(maxPriceRaw) > 0 ? Number(maxPriceRaw) : null;
  const minRating =
    minRatingRaw && Number(minRatingRaw) > 0 ? Number(minRatingRaw) : null;

  let query = supabase
    .from("vendors")
    .select(
      "id, slug, business_name_en, business_name_ta, category, state, district, town_city, locality, pin_code, city_area, address, google_maps_url, latitude, longitude, capacity_seating, capacity_dining, facilities, service_districts, description_en, description_ta, starting_price_inr, approval_status, is_featured, cover_image_url",
      { count: "exact" }
    )
    .eq("approval_status", "approved")
    .order("is_featured", { ascending: false })
    .order("created_at", { ascending: false });

  if (district) {
    query = query.or(
      `district.eq.${district},service_districts.cs.{${district}}`
    );
  }
  if (town) {
    query = query.ilike("town_city", `%${town}%`);
  }
  if (pinCode) {
    query = query.eq("pin_code", pinCode);
  }
  if (category) {
    query = query.eq("category", category);
  }
  if (maxPrice) {
    query = query.lte("starting_price_inr", maxPrice);
  }
  if (q) {
    query = query.or(
      `business_name_en.ilike.%${q}%,business_name_ta.ilike.%${q}%,city_area.ilike.%${q}%,town_city.ilike.%${q}%,locality.ilike.%${q}%`
    );
  }

  const from = (page - 1) * limit;
  const to = from + limit - 1;
  const [{ data, count, error }, { data: statsData }] = await Promise.all([
    minRating ? query.limit(100) : query.range(from, to),
    supabase
      .from("vendor_leaderboard")
      .select("vendor_id, average_rating, review_count"),
  ]);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const statsMap = new Map<
    string,
    { average_rating: number; review_count: number }
  >();
  (
    (statsData as
      | { vendor_id: string; average_rating: number | null; review_count: number | null }[]
      | null) ?? []
  ).forEach((s) => {
    statsMap.set(s.vendor_id, {
      average_rating: Number(s.average_rating ?? 0),
      review_count: Number(s.review_count ?? 0),
    });
  });

  const enriched = (data ?? []).map((v) => {
    const st = statsMap.get(v.id);
    return {
      ...v,
      average_rating: st?.average_rating,
      review_count: st?.review_count,
    };
  });

  if (minRating) {
    const ratingFiltered = enriched.filter(
      (v) => (v.average_rating ?? 0) >= minRating
    );
    const totalCount = ratingFiltered.length;
    return NextResponse.json({
      source: "supabase",
      vendors: ratingFiltered.slice(from, to + 1),
      page,
      limit,
      totalCount,
      totalPages: Math.ceil(totalCount / limit),
    });
  }

  const totalCount = count ?? enriched.length;
  return NextResponse.json({
    source: "supabase",
    vendors: enriched,
    page,
    limit,
    totalCount,
    totalPages: Math.ceil(totalCount / limit),
  });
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
    const cityAreaFallback = [parsed.data.locality, parsed.data.townCity]
      .filter(Boolean)
      .join(", ");

    const { data, error } = await supabase
      .from("vendors")
      .insert({
        owner_id: ctx.userId,
        slug,
        business_name_en: parsed.data.businessNameEn,
        business_name_ta: parsed.data.businessNameTa ?? null,
        category: parsed.data.category,
        state: parsed.data.state,
        district: parsed.data.district,
        town_city: parsed.data.townCity || null,
        locality: parsed.data.locality || null,
        pin_code: parsed.data.pinCode || null,
        city_area: parsed.data.cityArea || cityAreaFallback || null,
        address: parsed.data.address,
        google_maps_url: parsed.data.googleMapsUrl || null,
        latitude: parsed.data.latitude ?? null,
        longitude: parsed.data.longitude ?? null,
        capacity_seating: parsed.data.capacitySeating ?? null,
        capacity_dining: parsed.data.capacityDining ?? null,
        facilities: parsed.data.facilities ?? [],
        service_districts: parsed.data.serviceDistricts ?? [parsed.data.district],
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

    if (parsed.data.ownerFullName) {
      await supabase
        .from("profiles")
        .update({ full_name: parsed.data.ownerFullName })
        .eq("id", ctx.userId);
    }

    await supabase.from("activity_logs").insert({
      actor_id: ctx.userId,
      actor_role: ctx.profile.role,
      action: "vendor_application_submitted",
      entity_type: "vendor",
      entity_id: data.id,
      metadata: {
        district: parsed.data.district,
        town: parsed.data.townCity ?? null,
        category: parsed.data.category,
      },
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
