import { getServerAuthContext } from "@/lib/auth/guards";
import { isSupabaseConfigured } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { ExploreClient } from "@/components/customer/ExploreClient";
import type { VendorSummary } from "@/types/domain";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 12;

export default async function ExplorePage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    district?: string;
    town?: string;
    locality?: string;
    pinCode?: string;
    category?: string;
    maxPrice?: string;
    minRating?: string;
    page?: string;
  }>;
}) {
  const params = await searchParams;
  const q = params.q?.trim() ?? "";
  const district = params.district?.trim() ?? "";
  const town = params.town?.trim() ?? "";
  const locality = params.locality?.trim() ?? "";
  const pinCode = params.pinCode?.trim() ?? "";
  const category = params.category?.trim() ?? "";
  const maxPrice = params.maxPrice?.trim() ?? "";
  const minRating = params.minRating?.trim() ?? "";
  const currentPage = Math.max(
    1,
    Number.parseInt(params.page ?? "1", 10) || 1
  );

  let vendors: VendorSummary[] = [];
  let savedVendorIds: string[] = [];
  let totalCount = 0;

  if (isSupabaseConfigured()) {
    try {
      const [supabase, auth] = await Promise.all([
        createSupabaseServerClient(),
        getServerAuthContext(),
      ]);

      if (supabase) {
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
        if (locality) {
          query = query.or(
            `locality.ilike.%${locality}%,city_area.ilike.%${locality}%`
          );
        }
        if (pinCode) {
          query = query.eq("pin_code", pinCode);
        }
        if (category) {
          query = query.eq("category", category);
        }
        const parsedMaxPrice = Number(maxPrice);
        if (maxPrice && Number.isFinite(parsedMaxPrice) && parsedMaxPrice > 0) {
          query = query.lte("starting_price_inr", parsedMaxPrice);
        }
        if (q) {
          query = query.or(
            `business_name_en.ilike.%${q}%,business_name_ta.ilike.%${q}%,city_area.ilike.%${q}%,town_city.ilike.%${q}%,locality.ilike.%${q}%,description_en.ilike.%${q}%`
          );
        }

        const parsedMinRating = Number(minRating);
        const hasMinRating =
          Boolean(minRating) && Number.isFinite(parsedMinRating) && parsedMinRating > 0;
        const from = (currentPage - 1) * PAGE_SIZE;
        const to = from + PAGE_SIZE - 1;

        const [vendorRes, statsRes, favRes] = await Promise.all([
          hasMinRating ? query.limit(100) : query.range(from, to),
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
        (
          (statsRes.data as
            | {
                vendor_id: string;
                average_rating: number | null;
                review_count: number | null;
              }[]
            | null) ?? []
        ).forEach((s) => {
          statsMap.set(s.vendor_id, {
            average_rating: Number(s.average_rating ?? 0),
            review_count: Number(s.review_count ?? 0),
          });
        });

        const mapped: VendorSummary[] = (vendorRes.data ?? []).map((v) => {
          const st = statsMap.get(v.id);
          return {
            ...v,
            facilities: Array.isArray(v.facilities)
              ? (v.facilities as string[])
              : [],
            average_rating: st?.average_rating,
            review_count: st?.review_count,
          };
        });

        if (hasMinRating) {
          const filtered = mapped.filter(
            (v) => (v.average_rating ?? 0) >= parsedMinRating
          );
          totalCount = filtered.length;
          vendors = filtered.slice(from, to + 1);
        } else {
          vendors = mapped;
          totalCount = vendorRes.count ?? mapped.length;
        }

        savedVendorIds =
          (favRes.data as { vendor_id: string }[] | null)?.map(
            (f) => f.vendor_id
          ) ?? [];
      }
    } catch {
      vendors = [];
      totalCount = 0;
    }
  }

  return (
    <ExploreClient
      vendors={vendors}
      savedVendorIds={savedVendorIds}
      totalCount={totalCount}
      currentPage={currentPage}
      pageSize={PAGE_SIZE}
      initialQuery={q}
      initialDistrict={district}
      initialTown={town}
      initialLocality={locality}
      initialPinCode={pinCode}
      initialCategory={category}
      initialMaxPrice={maxPrice}
      initialMinRating={minRating}
    />
  );
}
