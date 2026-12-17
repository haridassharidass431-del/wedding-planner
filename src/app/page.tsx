import { getServerAuthContext } from "@/lib/auth/guards";
import { isSupabaseConfigured } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { CategoryGrid } from "@/components/home/CategoryGrid";
import { FeaturedVendors } from "@/components/home/FeaturedVendors";
import { HeroSearch } from "@/components/home/HeroSearch";
import { PopularMahals } from "@/components/home/PopularMahals";
import {
  RecommendedServices,
  type RecommendedServiceItem,
} from "@/components/home/RecommendedServices";
import { TrustSecuritySection } from "@/components/home/TrustSecuritySection";
import type { VendorSummary } from "@/types/domain";

export const dynamic = "force-dynamic";

interface LeaderboardRow {
  vendor_id: string;
  average_rating: number | null;
  review_count: number | null;
}

function mapVendorRows(
  rows: Record<string, unknown>[],
  statsMap: Map<string, { average_rating: number; review_count: number }>
): VendorSummary[] {
  return rows.map((row) => {
    const id = String(row.id);
    const stats = statsMap.get(id);
    return {
      id,
      slug: String(row.slug ?? ""),
      business_name_en: String(row.business_name_en ?? ""),
      business_name_ta: (row.business_name_ta as string | null) ?? null,
      category: String(row.category ?? ""),
      state: (row.state as string | null) ?? null,
      district: String(row.district ?? ""),
      town_city: (row.town_city as string | null) ?? null,
      locality: (row.locality as string | null) ?? null,
      pin_code: (row.pin_code as string | null) ?? null,
      city_area: (row.city_area as string | null) ?? null,
      capacity_seating: (row.capacity_seating as number | null) ?? null,
      capacity_dining: (row.capacity_dining as number | null) ?? null,
      facilities: Array.isArray(row.facilities)
        ? (row.facilities as string[])
        : [],
      description_en: (row.description_en as string | null) ?? null,
      description_ta: (row.description_ta as string | null) ?? null,
      starting_price_inr: Number(row.starting_price_inr ?? 0),
      approval_status: (row.approval_status as VendorSummary["approval_status"]) ?? "approved",
      is_featured: Boolean(row.is_featured),
      cover_image_url: (row.cover_image_url as string | null) ?? null,
      average_rating: stats?.average_rating,
      review_count: stats?.review_count,
    };
  });
}

async function loadHomeData(): Promise<{
  featuredVendors: VendorSummary[];
  popularMahals: VendorSummary[];
  recommendedServices: RecommendedServiceItem[];
  savedVendorIds: string[];
}> {
  if (!isSupabaseConfigured()) {
    return {
      featuredVendors: [],
      popularMahals: [],
      recommendedServices: [],
      savedVendorIds: [],
    };
  }

  try {
    const [supabase, auth] = await Promise.all([
      createSupabaseServerClient(),
      getServerAuthContext(),
    ]);

    if (!supabase) {
      return {
        featuredVendors: [],
        popularMahals: [],
        recommendedServices: [],
        savedVendorIds: [],
      };
    }

    const vendorCols =
      "id, slug, business_name_en, business_name_ta, category, state, district, town_city, locality, pin_code, city_area, capacity_seating, capacity_dining, facilities, description_en, description_ta, starting_price_inr, approval_status, is_featured, cover_image_url";

    const [featuredRes, mahalRes, servicesRes, statsRes, favRes] =
      await Promise.all([
        supabase
          .from("vendors")
          .select(vendorCols)
          .eq("approval_status", "approved")
          .order("is_featured", { ascending: false })
          .order("created_at", { ascending: false })
          .limit(4),
        supabase
          .from("vendors")
          .select(vendorCols)
          .eq("approval_status", "approved")
          .eq("category", "kalyana-mandapam")
          .order("is_featured", { ascending: false })
          .order("created_at", { ascending: false })
          .limit(4),
        supabase
          .from("services")
          .select(
            "id, title_en, title_ta, price_inr, price_unit, vendors!inner(slug, business_name_en, business_name_ta, district, town_city, approval_status)"
          )
          .eq("is_active", true)
          .eq("vendors.approval_status", "approved")
          .order("created_at", { ascending: false })
          .limit(6),
        supabase
          .from("vendor_leaderboard")
          .select("vendor_id, average_rating, review_count"),
        auth
          ? supabase
              .from("favorites")
              .select("vendor_id")
              .eq("customer_id", auth.userId)
          : Promise.resolve({ data: [] as { vendor_id: string }[] }),
      ]);

    const statsMap = new Map<
      string,
      { average_rating: number; review_count: number }
    >();
    ((statsRes.data as LeaderboardRow[] | null) ?? []).forEach((s) => {
      statsMap.set(s.vendor_id, {
        average_rating: Number(s.average_rating ?? 0),
        review_count: Number(s.review_count ?? 0),
      });
    });

    const featuredVendors = mapVendorRows(
      (featuredRes.data as Record<string, unknown>[] | null) ?? [],
      statsMap
    );

    const popularMahals = mapVendorRows(
      (mahalRes.data as Record<string, unknown>[] | null) ?? [],
      statsMap
    );

    const recommendedServices: RecommendedServiceItem[] = (
      (servicesRes.data as Record<string, unknown>[] | null) ?? []
    ).map((s) => {
      const v = s.vendors as Record<string, unknown> | null;
      return {
        id: String(s.id),
        title_en: String(s.title_en ?? ""),
        title_ta: (s.title_ta as string | null) ?? null,
        price_inr: Number(s.price_inr ?? 0),
        price_unit: String(s.price_unit ?? "per_event"),
        vendorSlug: String(v?.slug ?? ""),
        vendorNameEn: String(v?.business_name_en ?? ""),
        vendorNameTa: (v?.business_name_ta as string | null) ?? null,
        district: String(v?.district ?? ""),
        townCity: (v?.town_city as string | null) ?? null,
      };
    });

    const savedVendorIds =
      (favRes.data as { vendor_id: string }[] | null)?.map(
        (f) => f.vendor_id
      ) ?? [];

    return {
      featuredVendors,
      popularMahals,
      recommendedServices,
      savedVendorIds,
    };
  } catch {
    return {
      featuredVendors: [],
      popularMahals: [],
      recommendedServices: [],
      savedVendorIds: [],
    };
  }
}

export default async function HomePage() {
  const {
    featuredVendors,
    popularMahals,
    recommendedServices,
    savedVendorIds,
  } = await loadHomeData();

  return (
    <div className="space-y-2">
      <HeroSearch />
      <CategoryGrid />
      <FeaturedVendors vendors={featuredVendors} savedIds={savedVendorIds} />
      <PopularMahals mahals={popularMahals} savedIds={savedVendorIds} />
      <RecommendedServices services={recommendedServices} />
      <TrustSecuritySection />
    </div>
  );
}
