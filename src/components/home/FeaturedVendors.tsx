"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight, BadgeCheck, Heart, MapPin, Star } from "lucide-react";
import { TAMIL_NADU_DISTRICTS } from "@/lib/constants/districts";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { formatINR } from "@/lib/utils/format";
import type { VendorSummary } from "@/types/domain";

export function FeaturedVendors({
  vendors,
  isPreviewData,
}: {
  vendors: VendorSummary[];
  isPreviewData: boolean;
}) {
  const { locale, t } = useLanguage();
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [favNotice, setFavNotice] = useState<string | null>(null);

  async function toggleFavorite(vendorId: string) {
    setFavNotice(null);
    const alreadySaved = savedIds.includes(vendorId);
    const method = alreadySaved ? "DELETE" : "POST";
    const url = alreadySaved
      ? `/api/favorites?vendorId=${encodeURIComponent(vendorId)}`
      : "/api/favorites";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: alreadySaved ? undefined : JSON.stringify({ vendorId }),
    });

    if (res.status === 401 || res.status === 503) {
      const data = await res.json().catch(() => ({}));
      setFavNotice(data.error ?? "Sign in with Supabase configured to save favorites.");
      return;
    }

    if (res.ok) {
      setSavedIds((prev) =>
        alreadySaved ? prev.filter((id) => id !== vendorId) : [...prev, vendorId]
      );
    }
  }

  return (
    <section className="mt-8">
      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xl font-bold text-[#1B1615]">
              {locale === "ta" ? "அருகிலுள்ள பிரபலங்கள்" : "Popular near you"}
            </h2>
            {isPreviewData && (
              <span className="rounded-full border border-[#DFCDAE] bg-white px-2.5 py-0.5 text-[10px] font-semibold text-[#6E490E]">
                {locale === "ta" ? "மாதிரி" : "Sample"}
              </span>
            )}
          </div>
        </div>
        <Link
          href="/explore"
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#7C1D26] hover:underline"
        >
          <span>{locale === "ta" ? "அனைத்தும்" : "See all"}</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {favNotice && (
        <p className="mb-3 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
          {favNotice}
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        {vendors.slice(0, 4).map((vendor) => {
          const districtObj = TAMIL_NADU_DISTRICTS.find(
            (d) => d.slug === vendor.district
          );
          const districtLabel = districtObj
            ? locale === "ta"
              ? districtObj.nameTa
              : districtObj.nameEn
            : vendor.district;
          const isSaved = savedIds.includes(vendor.id);

          return (
            <article
              key={vendor.id}
              className="overflow-hidden rounded-2xl border border-[#E8DBC5] bg-white shadow-xs transition hover:shadow-md flex flex-col"
            >
              {/* Card Header */}
              <div className="flex items-center justify-between px-4 py-3 border-b border-[#F6EFE2]">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <h3 className="truncate text-sm font-bold text-[#1B1615]">
                      {locale === "ta" && vendor.business_name_ta
                        ? vendor.business_name_ta
                        : vendor.business_name_en}
                    </h3>
                    <BadgeCheck className="h-4 w-4 shrink-0 text-[#C8922A]" />
                  </div>
                  <p className="flex items-center gap-1 text-[11px] text-[#5F5551]">
                    <MapPin className="h-3 w-3 text-[#7C1D26]" />
                    <span className="truncate">
                      {vendor.city_area ? `${vendor.city_area} • ` : ""}
                      {districtLabel}
                    </span>
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => toggleFavorite(vendor.id)}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#EFE5D5] text-[#5F5551] hover:text-rose-600 transition"
                  aria-label={t.vendorCard.saveFavorite}
                >
                  <Heart
                    className={`h-4 w-4 ${
                      isSaved ? "fill-rose-600 text-rose-600" : ""
                    }`}
                  />
                </button>
              </div>

              {/* Card Visual */}
              <Link
                href={`/vendors/${vendor.slug}`}
                className="relative block aspect-[16/10] w-full bg-[#EFE5D5]"
              >
                {vendor.cover_image_url && (
                  <Image
                    src={vendor.cover_image_url}
                    alt={vendor.business_name_en}
                    fill
                    sizes="(max-width: 768px) 100vw, 380px"
                    className="object-cover"
                  />
                )}
                {vendor.average_rating ? (
                  <span className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1 rounded-full bg-black/70 px-2.5 py-0.5 text-[11px] font-bold text-[#F5E6C4] backdrop-blur-xs">
                    <Star className="h-3 w-3 fill-[#E9C46A] text-[#E9C46A]" />
                    {vendor.average_rating.toFixed(1)}
                  </span>
                ) : null}
              </Link>

              {/* Card Body */}
              <div className="flex flex-1 flex-col p-4">
                <div className="mt-auto flex items-center justify-between border-t border-[#F4ECE0] pt-3">
                  <div>
                    <span className="text-[10px] uppercase tracking-wider text-[#8A7D77]">
                      {t.vendorCard.startingFrom}{" "}
                    </span>
                    <span className="text-sm font-bold text-[#7C1D26]">
                      {formatINR(vendor.starting_price_inr)}
                    </span>
                  </div>
                  <Link
                    href={`/vendors/${vendor.slug}`}
                    className="rounded-xl bg-[#7C1D26] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#581219] transition"
                  >
                    {locale === "ta" ? "விவரங்கள்" : "View details"}
                  </Link>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
