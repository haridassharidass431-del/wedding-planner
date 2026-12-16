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
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#1B1615] sm:text-4xl">
            {locale === "ta"
              ? "தமிழ்நாடு நிகழ்வு விற்பனையாளர்கள்"
              : "Explore Tamil Nadu Event Vendors"}
          </h1>
          <p className="mt-1 text-sm text-[#5F5551]">
            {locale === "ta"
              ? "உள்நுழையாமல் பொதுப் பட்டியலைப் பாருங்கள். முன்பதிவுக்கு மட்டும் சரிபார்ப்பு தேவை."
              : "Guest browsing is open to all families. Only approved HAVENTRA vendors are listed."}
          </p>
        </div>
        {isPreviewData && (
          <span className="inline-flex w-fit items-center rounded-full border border-[#DFCDAE] bg-[#FFF8EB] px-3 py-1 text-xs font-semibold text-[#6E490E]">
            {locale === "ta"
              ? "மாதிரி தரவு (Supabase இணைப்பிற்குப் பின் நேரடி தரவு)"
              : "Phase 1 Showcase Catalog"}
          </span>
        )}
      </div>

      {/* Filters */}
      <div className="mb-8 rounded-2xl border border-[#E8DBC5] bg-white p-4 shadow-xs">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7C1D26]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.hero.searchPlaceholder}
              className="w-full rounded-xl border border-[#EFE5D5] bg-[#FCF9F2] py-2.5 pl-9 pr-3 text-sm focus:border-[#7C1D26] focus:outline-none"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              className="w-full rounded-xl border border-[#EFE5D5] bg-[#FCF9F2] px-3 py-2.5 text-sm focus:border-[#7C1D26] focus:outline-none"
            >
              <option value="">{t.hero.allDistricts}</option>
              {TAMIL_NADU_DISTRICTS.map((d) => (
                <option key={d.slug} value={d.slug}>
                  {locale === "ta" ? d.nameTa : d.nameEn}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-xl border border-[#EFE5D5] bg-[#FCF9F2] px-3 py-2.5 text-sm focus:border-[#7C1D26] focus:outline-none"
            >
              <option value="">{t.hero.allCategories}</option>
              {EVENT_CATEGORIES.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {locale === "ta" ? c.nameTa : c.nameEn}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-1">
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setDistrict("");
                setCategory("");
              }}
              className="flex w-full items-center justify-center gap-1 rounded-xl border border-[#DFCDAE] bg-[#FCF9F2] px-3 py-2.5 text-xs font-semibold text-[#5F5551] hover:text-[#1B1615]"
              title="Reset filters"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>{locale === "ta" ? "மீட்டமை" : "Reset"}</span>
            </button>
          </div>
        </div>
      </div>

      {filteredVendors.length === 0 ? (
        <div className="rounded-2xl border border-[#E8DBC5] bg-white p-12 text-center">
          <p className="text-base font-bold text-[#1B1615]">
            {locale === "ta"
              ? "பொருந்தும் விற்பனையாளர்கள் இல்லை"
              : "No matching vendors found"}
          </p>
          <p className="mt-1 text-sm text-[#5F5551]">
            {locale === "ta"
              ? "மாவட்டம் அல்லது பிரிவு வடிகட்டிகளை மாற்றி முயற்சிக்கவும்."
              : "Try clearing one of the district or category filters."}
          </p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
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
                <div className="relative h-48 w-full bg-[#EFE5D5]">
                  {vendor.cover_image_url && (
                    <Image
                      src={vendor.cover_image_url}
                      alt={vendor.business_name_en}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover"
                    />
                  )}
                  <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-[#1B1615]/80 px-2.5 py-1 text-[11px] font-semibold text-[#F5E6C4]">
                    <BadgeCheck className="h-3.5 w-3.5 text-[#E9C46A]" />
                    {t.vendorCard.verifiedBadge}
                  </span>
                </div>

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
                  <p className="mt-3 line-clamp-2 text-xs text-[#5F5551]">
                    {locale === "ta" && vendor.description_ta
                      ? vendor.description_ta
                      : vendor.description_en}
                  </p>
                  <div className="mt-auto pt-4 border-t border-[#F4ECE0] flex items-center justify-between">
                    <div>
                      <p className="text-[11px] text-[#8A7D77]">
                        {t.vendorCard.startingFrom}
                      </p>
                      <p className="text-base font-bold text-[#7C1D26]">
                        {formatINR(vendor.starting_price_inr)}
                      </p>
                    </div>
                    <Link
                      href={`/vendors/${vendor.slug}`}
                      className="rounded-lg bg-[#7C1D26] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#581219]"
                    >
                      {t.vendorCard.viewProfile}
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
