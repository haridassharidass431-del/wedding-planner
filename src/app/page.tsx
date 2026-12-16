import { SHOWCASE_VENDORS } from "@/data/catalogPreview";
import { isSupabaseConfigured } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { HeroSearch } from "@/components/home/HeroSearch";
import { CategoryGrid } from "@/components/home/CategoryGrid";
import { FeaturedVendors } from "@/components/home/FeaturedVendors";
import { ReelsPreview } from "@/components/home/ReelsPreview";
import { TrustSecuritySection } from "@/components/home/TrustSecuritySection";
import type { VendorSummary } from "@/types/domain";

async function loadFeaturedVendors(): Promise<{
  vendors: VendorSummary[];
  isPreviewData: boolean;
}> {
  if (!isSupabaseConfigured()) {
    return { vendors: SHOWCASE_VENDORS, isPreviewData: true };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return { vendors: SHOWCASE_VENDORS, isPreviewData: true };
  }

  const { data } = await supabase
    .from("vendors")
    .select(
      "id, slug, business_name_en, business_name_ta, category, district, city_area, description_en, description_ta, starting_price_inr, approval_status, is_featured, cover_image_url"
    )
    .eq("approval_status", "approved")
    .order("is_featured", { ascending: false })
    .limit(6);

  if (!data || data.length === 0) {
    return { vendors: SHOWCASE_VENDORS, isPreviewData: true };
  }

  return { vendors: data, isPreviewData: false };
}

export default async function HomePage() {
  const { vendors, isPreviewData } = await loadFeaturedVendors();

  return (
    <div>
      <HeroSearch />
      <CategoryGrid />
      <FeaturedVendors vendors={vendors} isPreviewData={isPreviewData} />
      <ReelsPreview />
      <TrustSecuritySection />
    </div>
  );
}
