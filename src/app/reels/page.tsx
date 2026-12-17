import { isSupabaseConfigured } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { ReelsFeedClient } from "@/components/customer/ReelsFeedClient";
import type { ReelItem } from "@/types/domain";

export const dynamic = "force-dynamic";

export default async function ReelsPage() {
  let reels: ReelItem[] = [];

  if (isSupabaseConfigured()) {
    try {
      const supabase = await createSupabaseServerClient();
      if (supabase) {
        const { data } = await supabase
          .from("reels")
          .select(
            "id, vendor_id, title_en, title_ta, thumbnail_url, video_storage_path, district, category, views_count, likes_count"
          )
          .eq("is_published", true)
          .order("created_at", { ascending: false })
          .range(0, 23);

        if (data && data.length > 0) {
          const vendorIds = Array.from(new Set(data.map((r) => r.vendor_id)));
          const { data: vendors } = await supabase
            .from("vendors")
            .select("id, slug, business_name_en, business_name_ta")
            .eq("approval_status", "approved")
            .in("id", vendorIds);

          const vendorMap = new Map(
            (vendors ?? []).map((v) => [v.id, v])
          );

          reels = data
            .filter((r) => vendorMap.has(r.vendor_id))
            .map((r) => {
              const v = vendorMap.get(r.vendor_id)!;
              return {
                ...r,
                vendor_name_en: v.business_name_en,
                vendor_name_ta: v.business_name_ta ?? v.business_name_en,
                vendor_slug: v.slug,
              };
            });
        }
      }
    } catch {
      reels = [];
    }
  }

  return <ReelsFeedClient initialReels={reels} />;
}
