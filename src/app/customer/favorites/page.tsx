import { getServerAuthContext } from "@/lib/auth/guards";
import { isSupabaseConfigured } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { FavoritesClient } from "@/components/customer/FavoritesClient";
import type { VendorSummary } from "@/types/domain";

export default async function CustomerFavoritesPage() {
  let vendors: VendorSummary[] = [];

  if (isSupabaseConfigured()) {
    const authCtx = await getServerAuthContext();
    const supabase = await createSupabaseServerClient();
    if (authCtx && supabase) {
      const { data: favs } = await supabase
        .from("favorites")
        .select("vendor_id")
        .eq("customer_id", authCtx.userId);

      const vendorIds = (favs ?? []).map((f) => f.vendor_id);
      if (vendorIds.length > 0) {
        const { data } = await supabase
          .from("vendors")
          .select(
            "id, slug, business_name_en, business_name_ta, category, district, city_area, description_en, description_ta, starting_price_inr, approval_status, is_featured, cover_image_url"
          )
          .in("id", vendorIds)
          .eq("approval_status", "approved");
        vendors = data ?? [];
      }
    }
  }

  return <FavoritesClient vendors={vendors} />;
}
