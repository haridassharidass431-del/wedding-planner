import { NextResponse } from "next/server";
import { getServerAuthContext } from "@/lib/auth/guards";
import { isSupabaseConfigured } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { vendorProfileUpdateSchema } from "@/lib/validation/vendor";

export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Supabase is not configured." }, { status: 503 });
  }

  const ctx = await getServerAuthContext();
  if (!ctx) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: "Database unavailable." }, { status: 503 });
  }

  const { data: vendor, error } = await supabase
    .from("vendors")
    .select("*")
    .eq("owner_id", ctx.userId)
    .single();

  if (error || !vendor) {
    return NextResponse.json({ error: "Vendor profile not found." }, { status: 404 });
  }

  return NextResponse.json({
    vendor,
    owner: {
      fullName: ctx.profile.full_name,
      email: ctx.profile.email,
      mobileNumber: ctx.profile.mobile_number,
      avatarUrl: ctx.profile.avatar_url,
    },
  });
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
    const parsed = vendorProfileUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid business profile data." },
        { status: 400 }
      );
    }

    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      return NextResponse.json({ error: "Database unavailable." }, { status: 503 });
    }

    const d = parsed.data;
    const cityAreaFallback = [d.locality, d.townCity].filter(Boolean).join(", ");

    // DB trigger guard_vendor_approval_columns guarantees approval_status cannot be self-elevated.
    const { data: updatedVendor, error: vendorErr } = await supabase
      .from("vendors")
      .update({
        business_name_en: d.businessNameEn,
        business_name_ta: d.businessNameTa || null,
        category: d.category,
        state: d.state,
        district: d.district,
        town_city: d.townCity || null,
        locality: d.locality || null,
        pin_code: d.pinCode || null,
        city_area: d.cityArea || cityAreaFallback || null,
        address: d.address,
        google_maps_url: d.googleMapsUrl || null,
        capacity_seating: d.capacitySeating ?? null,
        capacity_dining: d.capacityDining ?? null,
        facilities: d.facilities ?? [],
        service_districts:
          d.serviceDistricts && d.serviceDistricts.length > 0
            ? d.serviceDistricts
            : [d.district],
        description_en: d.descriptionEn,
        description_ta: d.descriptionTa || null,
        contact_email: d.contactEmail,
        contact_mobile: d.contactMobile,
        gst_or_reg_number: d.gstOrRegNumber || null,
        starting_price_inr: d.startingPriceInr,
      })
      .eq("owner_id", ctx.userId)
      .select("*")
      .single();

    if (vendorErr || !updatedVendor) {
      return NextResponse.json(
        { error: vendorErr?.message ?? "Vendor profile not found or forbidden." },
        { status: 400 }
      );
    }

    if (d.ownerFullName !== undefined || d.avatarUrl !== undefined) {
      await supabase
        .from("profiles")
        .update({
          full_name: d.ownerFullName ?? undefined,
          avatar_url: d.avatarUrl ?? undefined,
        })
        .eq("id", ctx.userId);
    }

    await supabase.from("activity_logs").insert({
      actor_id: ctx.userId,
      actor_role: ctx.profile.role,
      action: "vendor_profile_updated",
      entity_type: "vendor",
      entity_id: updatedVendor.id,
      metadata: {
        district: d.district,
        category: d.category,
      },
    });

    return NextResponse.json({ ok: true, vendor: updatedVendor });
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }
}
