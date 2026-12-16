import { SHOWCASE_VENDORS } from "@/data/catalogPreview";
import { isSupabaseConfigured } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { ExploreClient } from "@/components/customer/ExploreClient";
import type { VendorSummary } from "@/types/domain";

export default async function ExplorePage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; district?: string; category?: string }>;
}) {
  const params = await searchParams;
  let vendors: VendorSummary[] = SHOWCASE_VENDORS;
  let isPreviewData = true;

  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      const { data } = await supabase
        .from("vendors")
        .select(
          "id, slug, business_name_en, business_name_ta, category, district, city_area, description_en, description_ta, starting_price_inr, approval_status, is_featured, cover_image_url"
        )
        .eq("approval_status", "approved")
        .order("is_featured", { ascending: false });

      if (data && data.length > 0) {
        vendors = data;
        isPreviewData = false;
      }
    }
  }

  return (
    <ExploreClient
      vendors={vendors}
      isPreviewData={isPreviewData}
      initialQuery={params.q ?? ""}
      initialDistrict={params.district ?? ""}
      initialCategory={params.category ?? ""}
    />
  );
}
