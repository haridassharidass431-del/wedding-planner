import { notFound } from "next/navigation";
import { Store } from "lucide-react";
import { EmptyState } from "@/components/common/EmptyState";
import { VendorProfileClient } from "@/components/customer/VendorProfileClient";
import { getServerAuthContext, isDualVerified } from "@/lib/auth/guards";
import { isSupabaseConfigured } from "@/lib/env";
import { getServerLocale } from "@/lib/i18n/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type {
  ServicePackageItem,
  VendorServiceItem,
  VendorSummary,
} from "@/types/domain";

export const dynamic = "force-dynamic";

export default async function VendorDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const supabaseReady = isSupabaseConfigured();
  const [authCtx, locale] = await Promise.all([
    getServerAuthContext(),
    getServerLocale(),
  ]);

  if (!supabaseReady) {
    return (
      <EmptyState
        icon={Store}
        title={
          locale === "ta"
            ? "தரவுத்தளம் இணைக்கப்படவில்லை"
            : "Vendor profile requires database connection"
        }
        description={
          locale === "ta"
            ? "உண்மையான விற்பனையாளர் விவரங்களைப் பார்க்க Supabase சூழலை இணைக்கவும். போலி தகவல்கள் காட்டப்படாது."
            : "Connect Supabase to load real approved vendor profiles, genuine photos, and INR packages. Placeholder vendors are never shown."
        }
        actionLabel={locale === "ta" ? "தேடலுக்குத் திரும்பு" : "Back to Explore"}
        actionHref="/explore"
      />
    );
  }

  let vendor: VendorSummary | undefined;
  let services: VendorServiceItem[] = [];
  let packages: ServicePackageItem[] = [];
  let galleryUrls: string[] = [];
  let unavailableDates: string[] = [];
  let reviews: {
    id: string;
    rating: number;
    comment_en: string | null;
    comment_ta: string | null;
    vendor_reply: string | null;
    created_at: string;
  }[] = [];
  let isFavorited = false;

  const supabase = await createSupabaseServerClient();
  if (supabase) {
    const { data } = await supabase
      .from("vendors")
      .select("*")
      .eq("slug", slug)
      .eq("approval_status", "approved")
      .single();

    if (data) {
      const [
        { data: srvData },
        { data: pkgData },
        { data: mediaData },
        { data: availData },
        { data: revData },
        { data: statsData },
      ] = await Promise.all([
        supabase
          .from("services")
          .select("*")
          .eq("vendor_id", data.id)
          .eq("is_active", true),
        supabase
          .from("service_packages")
          .select("*")
          .eq("vendor_id", data.id)
          .eq("is_active", true),
        supabase
          .from("vendor_media")
          .select("public_url, media_kind, moderation_status")
          .eq("vendor_id", data.id)
          .eq("media_kind", "photo")
          .eq("moderation_status", "approved")
          .order("display_order"),
        supabase
          .from("vendor_availability")
          .select("available_date, status")
          .eq("vendor_id", data.id)
          .in("status", ["booked", "blocked"]),
        supabase
          .from("reviews")
          .select("id, rating, comment_en, comment_ta, vendor_reply, created_at")
          .eq("vendor_id", data.id)
          .eq("is_published", true)
          .order("created_at", { ascending: false })
          .limit(20),
        supabase
          .from("vendor_leaderboard")
          .select("average_rating, review_count")
          .eq("vendor_id", data.id)
          .maybeSingle(),
      ]);

      services = srvData ?? [];
      packages = (pkgData ?? []).map((p) => ({
        ...p,
        inclusions: Array.isArray(p.inclusions) ? (p.inclusions as string[]) : [],
      }));
      galleryUrls = (mediaData ?? [])
        .map((m) => m.public_url)
        .filter((u): u is string => Boolean(u));
      unavailableDates = (availData ?? []).map((a) => a.available_date);
      reviews = revData ?? [];

      vendor = {
        ...data,
        facilities: Array.isArray(data.facilities)
          ? (data.facilities as string[])
          : [],
        average_rating:
          statsData?.average_rating != null
            ? Number(statsData.average_rating)
            : undefined,
        review_count:
          statsData?.review_count != null
            ? Number(statsData.review_count)
            : undefined,
      };

      if (authCtx) {
        const { data: fav } = await supabase
          .from("favorites")
          .select("id")
          .eq("customer_id", authCtx.userId)
          .eq("vendor_id", data.id)
          .single();
        isFavorited = Boolean(fav);
      }
    }
  }

  if (!vendor) {
    notFound();
  }

  return (
    <VendorProfileClient
      vendor={vendor}
      services={services}
      packages={packages}
      galleryUrls={galleryUrls}
      unavailableDates={unavailableDates}
      reviews={reviews}
      initialFavorited={isFavorited}
      isAuthenticated={Boolean(authCtx)}
      isDualVerified={isDualVerified(authCtx)}
    />
  );
}
