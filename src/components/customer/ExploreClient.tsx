"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Search,
  SlidersHorizontal,
  Star,
  Store,
} from "lucide-react";
import { EmptyState } from "@/components/common/EmptyState";
import {
  LocationSelector,
  type LocationSelectionValue,
} from "@/components/common/LocationSelector";
import { CustomerVendorCard } from "@/components/common/VendorCard";
import { EVENT_CATEGORIES } from "@/lib/constants/categories";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import type { VendorSummary } from "@/types/domain";

const PRICE_OPTIONS = [
  { value: "", labelEn: "Any Budget", labelTa: "எந்த பட்ஜெட்டும்" },
  { value: "25000", labelEn: "Up to ₹25,000", labelTa: "₹25,000 வரை" },
  { value: "50000", labelEn: "Up to ₹50,000", labelTa: "₹50,000 வரை" },
  { value: "100000", labelEn: "Up to ₹1,00,000", labelTa: "₹1,00,000 வரை" },
  { value: "250000", labelEn: "Up to ₹2,50,000", labelTa: "₹2,50,000 வரை" },
];

const RATING_OPTIONS = [
  { value: "", labelEn: "All Ratings", labelTa: "அனைத்து மதிப்பீடு" },
  { value: "4.5", labelEn: "4.5+ Stars", labelTa: "4.5+ நட்சத்திரம்" },
  { value: "4", labelEn: "4.0+ Stars", labelTa: "4.0+ நட்சத்திரம்" },
  { value: "3", labelEn: "3.0+ Stars", labelTa: "3.0+ நட்சத்திரம்" },
];

export function ExploreClient({
  vendors,
  savedVendorIds = [],
  totalCount,
  currentPage,
  pageSize,
  initialQuery = "",
  initialDistrict = "",
  initialTown = "",
  initialLocality = "",
  initialPinCode = "",
  initialCategory = "",
  initialMaxPrice = "",
  initialMinRating = "",
}: {
  vendors: VendorSummary[];
  savedVendorIds?: string[];
  totalCount: number;
  currentPage: number;
  pageSize: number;
  initialQuery?: string;
  initialDistrict?: string;
  initialTown?: string;
  initialLocality?: string;
  initialPinCode?: string;
  initialCategory?: string;
  initialMaxPrice?: string;
  initialMinRating?: string;
}) {
  const router = useRouter();
  const { locale, t } = useLanguage();
  const [query, setQuery] = useState(initialQuery);
  const [location, setLocation] = useState<LocationSelectionValue>({
    state: "Tamil Nadu",
    district: initialDistrict,
    town: initialTown,
    locality: initialLocality,
    pinCode: initialPinCode,
  });
  const [category, setCategory] = useState(initialCategory);
  const [maxPrice, setMaxPrice] = useState(initialMaxPrice);
  const [minRating, setMinRating] = useState(initialMinRating);

  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));

  function buildExploreUrl(overrides?: {
    q?: string;
    location?: LocationSelectionValue;
    category?: string;
    maxPrice?: string;
    minRating?: string;
    page?: number;
  }) {
    const nextQ = overrides?.q ?? query;
    const nextLoc = overrides?.location ?? location;
    const nextCat = overrides?.category ?? category;
    const nextMaxPrice = overrides?.maxPrice ?? maxPrice;
    const nextMinRating = overrides?.minRating ?? minRating;
    const nextPage = overrides?.page ?? 1;

    const params = new URLSearchParams();
    if (nextQ.trim()) params.set("q", nextQ.trim());
    if (nextLoc.district) params.set("district", nextLoc.district);
    if (nextLoc.town) params.set("town", nextLoc.town);
    if (nextLoc.locality) params.set("locality", nextLoc.locality);
    if (nextLoc.pinCode) params.set("pinCode", nextLoc.pinCode);
    if (nextCat) params.set("category", nextCat);
    if (nextMaxPrice) params.set("maxPrice", nextMaxPrice);
    if (nextMinRating) params.set("minRating", nextMinRating);
    if (nextPage > 1) params.set("page", String(nextPage));

    const qs = params.toString();
    return qs ? `/explore?${qs}` : "/explore";
  }

  function applyFilters(e?: React.FormEvent) {
    if (e) e.preventDefault();
    router.push(buildExploreUrl({ page: 1 }));
  }

  function handleReset() {
    const emptyLoc: LocationSelectionValue = {
      state: "Tamil Nadu",
      district: "",
      town: "",
      locality: "",
      pinCode: "",
    };
    setQuery("");
    setLocation(emptyLoc);
    setCategory("");
    setMaxPrice("");
    setMinRating("");
    router.push("/explore");
  }

  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-gradient-to-r from-[#8B1428] via-[#6E0F1F] to-[#4A0B17] p-5 text-white shadow-md sm:p-6">
        <h1 className="font-display text-2xl font-bold sm:text-3xl">
          {locale === "ta"
            ? "தமிழ்நாடு மஹால் & நிகழ்வு சேவைகள்"
            : "Discover Mahals & Event Vendors"}
        </h1>
        <p className="mt-1 text-xs text-slate-200 sm:text-sm">
          {locale === "ta"
            ? "மாவட்டம், ஊர், பட்ஜெட் மற்றும் மதிப்பீடு மூலம் உண்மையான விற்பனையாளர்களைத் தேடுங்கள்."
            : "Search real approved vendors across Tamil Nadu by location, category, INR budget, and rating."}
        </p>
      </div>

      {/* Location, Budget, Rating & Category Filter Form */}
      <form
        onSubmit={applyFilters}
        className="space-y-4 rounded-2xl border border-[#C9A24A]/35 bg-white p-4 shadow-xs sm:p-5"
      >
        <div className="flex flex-col gap-2.5 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8B1428]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.hero.searchPlaceholder}
              className="min-h-[46px] w-full rounded-xl border border-[#C9A24A]/35 bg-[#FFF8EC] py-2.5 pl-9 pr-3 text-sm text-[#29221E] focus:border-[#8B1428] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex gap-2">
            <button
              type="submit"
              className="min-h-[46px] flex-1 sm:flex-none rounded-xl bg-[#8B1428] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#6E0F1F]"
            >
              {t.hero.searchCta}
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="min-h-[46px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#C9A24A]/35 bg-[#FFF8EC] px-4 py-2.5 text-xs font-semibold text-[#29221E] hover:bg-slate-100"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>{locale === "ta" ? "மீட்டமை" : "Reset"}</span>
            </button>
          </div>
        </div>

        <LocationSelector
          value={location}
          onChange={(nextLoc) => {
            setLocation(nextLoc);
            router.push(buildExploreUrl({ location: nextLoc, page: 1 }));
          }}
          compact
        />

        {/* Budget + Rating Row */}
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-[11px] font-semibold text-[#5E524C]">
              {locale === "ta" ? "அதிகபட்ச பட்ஜெட் (INR)" : "Maximum Budget (INR)"}
            </label>
            <select
              value={maxPrice}
              onChange={(e) => {
                setMaxPrice(e.target.value);
                router.push(
                  buildExploreUrl({ maxPrice: e.target.value, page: 1 })
                );
              }}
              className="min-h-[44px] w-full rounded-xl border border-[#C9A24A]/35 bg-[#FFF8EC] px-3 text-xs sm:text-sm text-[#29221E] focus:border-[#8B1428] focus:bg-white focus:outline-none"
            >
              {PRICE_OPTIONS.map((opt) => (
                <option key={opt.value || "any"} value={opt.value}>
                  {locale === "ta" ? opt.labelTa : opt.labelEn}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-semibold text-[#5E524C]">
              {locale === "ta" ? "குறைந்தபட்ச மதிப்பீடு" : "Minimum Rating"}
            </label>
            <div className="flex flex-wrap gap-1.5">
              {RATING_OPTIONS.map((opt) => {
                const active = minRating === opt.value;
                return (
                  <button
                    key={opt.value || "all"}
                    type="button"
                    onClick={() => {
                      setMinRating(opt.value);
                      router.push(
                        buildExploreUrl({ minRating: opt.value, page: 1 })
                      );
                    }}
                    className={`inline-flex min-h-[40px] items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                      active
                        ? "bg-[#8B1428] text-[#C9A24A]"
                        : "border border-[#C9A24A]/35 bg-[#FFF8EC] text-[#29221E] hover:border-[#C9A24A]"
                    }`}
                  >
                    {opt.value && (
                      <Star className="h-3.5 w-3.5 fill-[#C9A24A] text-[#C9A24A]" />
                    )}
                    <span>{locale === "ta" ? opt.labelTa : opt.labelEn}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* One-tap Category Chips */}
        <div className="flex gap-2 overflow-x-auto pb-1 pt-1">
          <button
            type="button"
            onClick={() => {
              setCategory("");
              router.push(buildExploreUrl({ category: "", page: 1 }));
            }}
            className={`min-h-[38px] shrink-0 rounded-full px-3.5 py-1 text-xs font-semibold transition ${
              category === ""
                ? "bg-[#8B1428] text-white"
                : "border border-[#C9A24A]/35 bg-[#FFF8EC] text-[#29221E] hover:border-[#C9A24A]"
            }`}
          >
            {locale === "ta" ? "அனைத்தும்" : "All Categories"}
          </button>
          {EVENT_CATEGORIES.map((c) => (
            <button
              key={c.slug}
              type="button"
              onClick={() => {
                setCategory(c.slug);
                router.push(buildExploreUrl({ category: c.slug, page: 1 }));
              }}
              className={`min-h-[38px] shrink-0 rounded-full px-3.5 py-1 text-xs font-semibold transition ${
                category === c.slug
                  ? "bg-[#8B1428] text-white"
                  : "border border-[#C9A24A]/35 bg-[#FFF8EC] text-[#29221E] hover:border-[#C9A24A]"
              }`}
            >
              {locale === "ta" ? c.nameTa : c.nameEn}
            </button>
          ))}
        </div>
      </form>

      {/* Results Summary */}
      <div className="flex items-center justify-between text-xs text-[#5E524C]">
        <span>
          {locale === "ta"
            ? `${totalCount} சரிபார்க்கப்பட்ட விற்பனையாளர்கள்`
            : `${totalCount} approved listing${totalCount === 1 ? "" : "s"} found`}
        </span>
        {totalCount > 0 && (
          <span>
            {locale === "ta"
              ? `பக்கம் ${currentPage} / ${totalPages}`
              : `Page ${currentPage} of ${totalPages}`}
          </span>
        )}
      </div>

      {/* Results Grid or Clear Empty State */}
      {vendors.length === 0 ? (
        <EmptyState
          icon={Store}
          title={
            locale === "ta"
              ? "பொருந்தும் விற்பனையாளர்கள் எதுவும் கிடைக்கவில்லை"
              : "No approved vendors match these filters"
          }
          description={
            locale === "ta"
              ? "HAVENTRA போலி தகவல்களைக் காட்டுவதில்லை. மாவட்டம், பட்ஜெட் அல்லது பிரிவை மாற்றி மீண்டும் தேடுங்கள்."
              : "HAVENTRA only shows real admin-approved businesses. Try clearing a location, budget, or rating filter."
          }
          actionLabel={locale === "ta" ? "வடிகட்டிகளை நீக்குக" : "Clear All Filters"}
          actionHref="/explore"
        />
      ) : (
        <>
          <div className="grid gap-5 sm:grid-cols-2">
            {vendors.map((vendor) => (
              <CustomerVendorCard
                key={vendor.id}
                vendor={vendor}
                initialSaved={savedVendorIds.includes(vendor.id)}
              />
            ))}
          </div>

          {totalPages > 1 && (
            <nav
              aria-label="Vendor pagination"
              className="flex items-center justify-center gap-3 pt-2"
            >
              <button
                type="button"
                disabled={currentPage <= 1}
                onClick={() =>
                  router.push(buildExploreUrl({ page: currentPage - 1 }))
                }
                className="inline-flex min-h-[44px] items-center gap-1 rounded-xl border border-[#C9A24A]/35 bg-white px-4 py-2 text-xs font-semibold text-[#29221E] hover:border-[#8B1428] disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
                <span>{locale === "ta" ? "முந்தைய" : "Previous"}</span>
              </button>

              <span className="rounded-xl bg-[#8B1428] px-3.5 py-2 text-xs font-bold text-[#C9A24A]">
                {currentPage} / {totalPages}
              </span>

              <button
                type="button"
                disabled={currentPage >= totalPages}
                onClick={() =>
                  router.push(buildExploreUrl({ page: currentPage + 1 }))
                }
                className="inline-flex min-h-[44px] items-center gap-1 rounded-xl border border-[#C9A24A]/35 bg-white px-4 py-2 text-xs font-semibold text-[#29221E] hover:border-[#8B1428] disabled:opacity-40"
              >
                <span>{locale === "ta" ? "அடுத்தது" : "Next"}</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </nav>
          )}
        </>
      )}
    </div>
  );
}
