"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { BadgeCheck, MapPin, Search, SlidersHorizontal, Star } from "lucide-react";
import { EVENT_CATEGORIES } from "@/lib/constants/categories";
import { TAMIL_NADU_DISTRICTS } from "@/lib/constants/districts";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { formatINR } from "@/lib/utils/format";
import type { VendorSummary } from "@/types/domain";

export function ExploreClient({
  vendors,
  isPreviewData,
  initialQuery = "",
  initialDistrict = "",
  initialCategory = "",
}: {
  vendors: VendorSummary[];
  isPreviewData: boolean;
  initialQuery?: string;
  initialDistrict?: string;
  initialCategory?: string;
}) {
  const { locale, t } = useLanguage();
  const [query, setQuery] = useState(initialQuery);
  const [district, setDistrict] = useState(initialDistrict);
  const [category, setCategory] = useState(initialCategory);

  const filteredVendors = useMemo(() => {
    const q = query.trim().toLowerCase();
    return vendors.filter((v) => {
      if (district && v.district !== district) return false;
      if (category && v.category !== category) return false;
      if (q) {
        const hay = `${v.business_name_en} ${v.business_name_ta ?? ""} ${
          v.city_area ?? ""
        } ${v.description_en ?? ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [vendors, query, district, category]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-[#1B1615]">
          {locale === "ta" ? "நிகழ்வு சேவைகள்" : "Find event services"}
        </h1>
        {isPreviewData && (
          <span className="inline-flex shrink-0 items-center rounded-full border border-[#DFCDAE] bg-[#FFF8EB] px-2.5 py-1 text-[10px] font-semibold text-[#6E490E]">
            {locale === "ta" ? "மாதிரி" : "Sample"}
          </span>
        )}
      </div>

      <div className="rounded-2xl border border-[#E8DBC5] bg-white p-3 shadow-xs sm:p-4">
        <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_150px_150px_auto]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7C1D26]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.hero.searchPlaceholder}
              className="w-full rounded-xl border border-[#EFE5D5] bg-white py-3 pl-9 pr-3 text-sm focus:border-[#7C1D26] focus:outline-none"
            />
          </div>

          <div>
            <select
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              aria-label={t.hero.allDistricts}
              className="w-full rounded-xl border border-[#EFE5D5] bg-white px-3 py-3 text-sm focus:border-[#7C1D26] focus:outline-none"
            >
              <option value="">{t.hero.allDistricts}</option>
              {TAMIL_NADU_DISTRICTS.map((d) => (
                <option key={d.slug} value={d.slug}>
                  {locale === "ta" ? d.nameTa : d.nameEn}
                </option>
              ))}
            </select>
          </div>

          <div>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              aria-label={t.hero.allCategories}
              className="w-full rounded-xl border border-[#EFE5D5] bg-white px-3 py-3 text-sm focus:border-[#7C1D26] focus:outline-none"
            >
              <option value="">{t.hero.allCategories}</option>
              {EVENT_CATEGORIES.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {locale === "ta" ? c.nameTa : c.nameEn}
                </option>
              ))}
            </select>
          </div>

          {(query || district || category) && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setDistrict("");
                setCategory("");
              }}
              aria-label={locale === "ta" ? "வடிகட்டிகளை மீட்டமை" : "Reset filters"}
              className="flex items-center justify-center gap-1 rounded-xl border border-[#DFCDAE] bg-white px-3 py-2.5 text-xs font-semibold text-[#5F5551] hover:text-[#1B1615]"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>{locale === "ta" ? "அழி" : "Clear"}</span>
            </button>
          )}
        </div>
      </div>

      {filteredVendors.length === 0 ? (
        <div className="rounded-2xl border border-[#E8DBC5] bg-white p-8 text-center">
          <p className="text-sm font-bold text-[#1B1615]">
            {locale === "ta"
              ? "பொருந்தும் விற்பனையாளர்கள் இல்லை"
              : "No matching vendors found"}
          </p>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2">
          {filteredVendors.map((vendor) => {
            const distObj = TAMIL_NADU_DISTRICTS.find(
              (d) => d.slug === vendor.district
            );
            const distLabel = distObj
              ? locale === "ta"
                ? distObj.nameTa
                : distObj.nameEn
              : vendor.district;

            return (
              <article
                key={vendor.id}
                className="overflow-hidden rounded-2xl border border-[#E8DBC5] bg-white shadow-xs flex flex-col"
              >
                <Link
                  href={`/vendors/${vendor.slug}`}
                  className="relative block h-48 w-full bg-[#EFE5D5]"
                  aria-label={vendor.business_name_en}
                >
                  {vendor.cover_image_url && (
                    <Image
                      src={vendor.cover_image_url}
                      alt={vendor.business_name_en}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover"
                    />
                  )}
                  <span className="absolute left-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-[#7C1D26] shadow-sm" aria-label={t.vendorCard.verifiedBadge}>
                    <BadgeCheck className="h-4 w-4" />
                  </span>
                </Link>

                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="text-base font-bold text-[#1B1615]">
                      {locale === "ta" && vendor.business_name_ta
                        ? vendor.business_name_ta
                        : vendor.business_name_en}
                    </h2>
                    {vendor.average_rating ? (
                      <span className="inline-flex items-center gap-1 rounded bg-[#FFF8EB] px-2 py-0.5 text-xs font-bold text-[#6E490E]">
                        <Star className="h-3.5 w-3.5 fill-[#C8922A] text-[#C8922A]" />
                        {vendor.average_rating.toFixed(1)}
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-1 inline-flex items-center gap-1 text-xs text-[#5F5551]">
                    <MapPin className="h-3.5 w-3.5 text-[#7C1D26]" />
                    <span>
                      {vendor.city_area ? `${vendor.city_area} • ` : ""}
                      {distLabel}
                    </span>
                  </p>
                  <div className="mt-3 flex items-center justify-between border-t border-[#F4ECE0] pt-3">
                    <div>
                      <p className="text-sm font-bold text-[#7C1D26]">
                        {formatINR(vendor.starting_price_inr)}
                      </p>
                      <p className="text-[10px] text-[#8A7D77]">
                        {t.vendorCard.startingFrom}
                      </p>
                    </div>
                    <Link
                      href={`/vendors/${vendor.slug}`}
                      className="rounded-lg bg-[#7C1D26] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#581219]"
                    >
                      {locale === "ta" ? "விவரங்கள்" : "View details"}
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
